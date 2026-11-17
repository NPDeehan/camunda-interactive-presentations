# BPMN diagrams on slides

How the diagram components work, how to author a walk-through that teaches something,
and the bpmn-js specifics that cost time when you meet them for the first time.

- [The two components](#the-two-components)
- [Step options](#step-options)
- [Authoring a tour](#authoring-a-tour)
- [Choosing element ids](#choosing-element-ids)
- [Zooming with view](#zooming-with-view)
- [Element-template icons](#element-template-icons)
- [How the highlighting works](#how-the-highlighting-works)
- [Troubleshooting](#troubleshooting)

## The two components

`<BpmnDiagram>` renders a model and applies per-click state to it. `<DiagramTour>`
wraps it and adds the caption block — a title, a line of text, a brand icon and the
progress dots. Reach for `DiagramTour` whenever you are explaining a model, and for
bare `BpmnDiagram` when the slide's own text does the explaining.

```html
<BpmnDiagram diagram="example-agent" height="420px"
  :steps="[{ focus: ['agent'] }, { focus: ['tool_refund'], tone: 'orange' }]" />
```

`diagram` is the path under `bpmn/` without the extension, matched case-insensitively.
Subfolders work (`diagram="patterns/agent"`), and so does a bare filename when it is
unambiguous. Both components register their own clicks with Slidev, so the slide needs
no `clicks:` frontmatter.

Other props: `height` (CSS length; `100%` inside a flex or grid parent), `hide` (ids
never shown — useful for presenting a subset of a bigger model), `focus` (a static
highlight when you are not using steps), `at` (offset, when something else on the
slide consumes the first clicks), `padding`, `interactive`.

`DiagramTour` also takes `layout`: `below` (default), `side` (caption beside the
diagram) or `fill` (diagram takes the leftover height, caption underneath — for a
slide that is nothing but the tour).

## Step options

One entry per click. `steps[0]` is what is on screen before anyone presses anything,
`steps[1]` after the first click, and so on.

| Key | Effect |
|---|---|
| `focus` | ids to highlight; everything else fades to 25% |
| `tone` | `purple` (default), `orange` or `green` for the focus colour |
| `view` | ids to zoom the canvas to; omit to show the whole model |
| `sequence` | ids lit one after another on a loop, as a simulated run |
| `badges` | `{ id: 'label' }` pinned to elements |
| `reveal` | ids that appear at this step and are hidden before it |
| `active` | ids drawn as "currently running" (success green) |
| `title`, `text`, `icon` | the caption (`DiagramTour` only) |

`reveal` hides an element and everything attached to it — children of a hidden
container, and connections touching a hidden shape — so revealing a sub-process
brings its whole subtree with it rather than leaving orphan arrows.

## Authoring a tour

A good tour is an argument, not a tour of the shapes. Each step should earn its click
by saying something the previous step did not.

A shape that works for most models:

1. **The whole model, nothing highlighted.** Say what it is and what it does. People
   need the shape of the thing before the detail.
2. **The containing structure.** The agent boundary, the pool, the happy path.
3. **The mechanism** — two or three steps, each on one part, in the order the
   argument needs rather than the order the model is drawn.
4. **The payoff.** End on the outcome or the point, not on the last box.

Four to six steps is the sweet spot. Past that an audience stops tracking which
highlight is new.

Keep captions to a title of about six words and two lines of text. The diagram is
doing the explaining; the caption is a label for what the audience is already
looking at. If a caption needs three lines, it is carrying an idea that deserves its
own step.

Use `tone` for meaning, consistently within a deck: purple for the thing itself,
green for what people or tools do, orange for control, limits and consequences.
Arbitrary colour changes read as decoration and dilute the ones that mean something.

## Choosing element ids

Every step names element ids, so ids are the tour's API.

For models you draw yourself, use words: `agent`, `tool_refund`, `gate_approve`,
`end_resolved`. A tour written against `Activity_0x9f2a1` is unreadable a month later
and unmaintainable by anyone else.

For models exported from the Camunda Web Modeler, the ids are generated and you
should not renumber them by hand — the model is the source of truth and may be
redeployed. List them first:

```bash
grep -oE '<bpmn:[a-zA-Z]+ id="[^"]*"( name="[^"]*")?' model.bpmn
```

That gives id/name pairs to write steps against. Also grep for `attachedToRef` to
find boundary events and for `sourceRef`/`targetRef` to understand the flows, since
a tour that highlights a path has to know which elements are on it.

If a step silently highlights nothing, the id is wrong — the components ignore ids
they cannot find rather than throwing, which keeps a typo from blanking the slide
but also means you have to be looking to notice.

## Zooming with view

A model wider than about 1100 diagram units renders too small to read in a slide-sized
frame. `view` is the answer: zoom to the part under discussion rather than shrinking
everything.

```js
{ view: ['judge', 'gw_good', 'store_memory'], focus: ['judge'], … }
```

The component expands the requested box to the frame's aspect ratio, clamps it inside
the model's bounds, and caps the zoom at 1.5 px per diagram unit so that focusing one
small task does not fill the slide with two enormous boxes.

Two things to get right:

- **List whole rows.** The crop is rectangular, so a view that stops between two rows
  of tasks slices the row above in half. Include the elements that share a band even
  when they are not what you are highlighting.
- **Zoom when the model is genuinely too big, not by reflex.** A model that fits is
  more legible whole, and a tour that zooms on every step is seasick to watch.

Tall models — several variants stacked in one file — are the best case for `view`:
one step per variant, each zoomed to its own band.

## Element-template icons

Models exported from the Camunda Web Modeler carry each connector's logo inline as a
`zeebe:modelerTemplateIcon` data URI. Plain bpmn-js ignores it, so an AI agent, an MCP
client and a HubSpot call all render as the same grey service task.

`composables/bpmnTemplateIcons.ts` is a custom bpmn-js renderer that draws them, the
way the Modeler does. It needs nothing from you: exported models just look right.

Models you draw yourself have no templates. The renderer falls back to the Camunda AI
agent icon for ad-hoc sub-processes, on the reasoning that in these decks an ad-hoc
sub-process always means an agent. If you want a connector logo on a hand-drawn task,
add a real `zeebe:modelerTemplateIcon` attribute to it, copied from an exported model
— don't invent a logo for an abstract task like "Pay invoice", which would be
claiming a specific product that is not what the slide means.

The icon is drawn into the element group rather than into `.djs-visual`, so the focus
and dim rules never repaint it; `styles/bpmn.css` restates dimming for
`.bpmn-template-icon` explicitly. Keep that in mind if you add styling.

## How the highlighting works

`BpmnDiagram` applies CSS classes through the bpmn-js canvas API
(`canvas.addMarker(id, 'is-focus')`) and `styles/bpmn.css` does the rest. It never
touches SVG attributes directly, which is what lets everything animate and lets a
step be undone cleanly when you click back.

Two details that bite:

- The `has-focus` class goes on `.bpmn-frame`, the outer element — that is what the
  dim rules select. Putting it on the inner canvas silently disables every dim rule
  in the deck, with no error anywhere.
- CSS specificity decides what wins when an element is both focused and active. The
  active-token rules double their class (`.is-active.is-active`) to outrank the toned
  focus rules, because a step usually sets `focus` and `sequence` together and the
  running element has to stand out from its focused neighbours.

Label boxes are widened 1.5× at import, keeping them centred. The Modeler measures
label wrapping in Arial; Poppins is wider, so without this "Output" renders as
"Outpu / t". If you ever see a label wrapping mid-word, that is the mechanism to look
at.

## Troubleshooting

**"Diagram not found: x"** — the `diagram` prop does not match a file under `bpmn/`.
Check the path relative to `bpmn/`, without `.bpmn`.

**A step highlights nothing** — wrong id. Grep the model.

**The diagram is tiny** — the model is wide and the frame is short. Use `view` steps,
or give the tour more height by shortening the title.

**A shape is cut in half at the edge of a zoom** — the `view` set stops mid-row. Add
the elements beside it.

**Everything stays dark, nothing dims** — `has-focus` is not landing on `.bpmn-frame`.

**The whole slide is blank in a screenshot** — the shot was taken during the fade
transition, not a diagram failure. Wait longer; `scripts/shoot.mjs` handles this.

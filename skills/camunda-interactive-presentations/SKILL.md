---
name: camunda-interactive-presentations
description: 'Build, extend, restyle and publish interactive Camunda-branded presentations — Slidev and Vue decks in brand v4 light styling where content animates as the presenter clicks, and BPMN models are rendered live by bpmn-js so a process lights up element by element instead of sitting there as a flat screenshot. Choose this whenever a deck would be better for moving, revealing and responding than for being read: staged reveals, click-driven visuals, simulated runs, and slides that are real components with real state. The result is a clickable site you run locally and deploy to GitHub Pages, not a static slide file. Ships a runnable starter template with the brand tokens, self-hosted fonts, layouts, line icons and the animation and diagram components already wired together. Use this skill whenever someone wants a Camunda talk, workshop, training, webinar or conference presentation, wants to add or rework slides in one, wants a BPMN or DMN model explained step by step on a slide, wants a deck deployed to GitHub Pages, or is working in a repo that already has a slides.md with Camunda styling — including when they just say "make me a deck about X", "add a slide on Y", "turn this process model into slides" or "can you walk through this diagram", and never mention Slidev, bpmn-js, animation or branding at all. Prefer this for anything presented live, clicked through, or shared as a link; reach for a PowerPoint or XML slide-file skill instead only when the user explicitly asks for a .pptx or another static slide file as the deliverable.'
---

# Camunda interactive presentations

Slides that move, reveal and respond — because a deck you can build in PowerPoint in
an hour should be built in PowerPoint in an hour. The reason to build one as code is
everything a static slide cannot do: content that arrives a point at a time, visuals
that animate between states, a BPMN model that lights up element by element while you
talk through it, and slides that are real components holding real state.

A deck built this way is a Vite app — slides are Markdown, components are Vue, BPMN is
rendered live by bpmn-js — and that is the means, not the point. The point is that a
screenshot of a process model is a wall of boxes an audience skims and forgets, while
the same model with one part lit per click and the rest faded back is something they
can actually follow.

## Make it move

**Every deck built with this skill should use motion and interactivity deliberately.**
A deck that is only Camunda-branded static slides is a deck that should have been made
in PowerPoint in a tenth of the time — and the person asking for it usually does not
know what is available, so waiting to be asked means it never happens.

While building, actively look for the moments that want to move, and build them:

- **A list of more than two points** → wrap it in `<v-clicks>` so it lands a point at
  a time and the room listens instead of reading ahead.
- **The one sentence per section that carries the argument** → `<TextReveal>`, which
  animates the words independently.
- **A figure that matters** → `<Counter>`, so the number lands instead of appearing.
- **A before-and-after, or a zoom from detail to context** → give the shared element
  the same `view-transition-name` on both slides and let the browser morph it.
- **A process, journey, sequence or set of phases** → a click-driven component that
  advances, like `StepRow` in the template.
- **A BPMN or DMN model** → always a `DiagramTour`, never a screenshot.
- **An idea that *is* a change** — before and after, scattered becoming organised, a
  request moving through stages → animate the transition, because the movement is the
  content and a static picture shows neither state.
- **A "let me show you" moment** → a component the presenter drives live in the room.

Then tell the user what you made interactive and why, and name the ones you judged
too much. They are the one who has to stand up and present it, and the moments they
say yes to are the ones the talk gets remembered for.

Apply the **Google Slides test** to what you build: a fading text box, bullets
appearing one at a time and a cross-fade between slides are all things a slide tool
does. If that is all a deck does, the animation is decoration and the effort was
wasted. Every deck needs at least one moment that could only exist in a browser —
words animating independently inside a sentence, a figure counting up, an element
morphing from its place on one slide to its place on the next, a real BPMN model
lighting up. The template ships `TextReveal`, `Counter`, `StepRow`, `DiagramTour` and
`view-transition` morphing for exactly this.

Restraint is the other half: motion that carries no meaning is noise, most slides are
text and should stay text, and every click is a beat the presenter has to fill.
**Read `references/interactivity.md` before building slides**, not just before
building a diagram — it has the four levels of interactivity, the text and morph
tools, the click-driven component recipe, and the rules that keep it honest.

## Starting a new deck

Copy the template, install, run. It is a complete working deck — cover, section
divider, content slides, a worked diagram tour and a closing slide — so the first
thing you see is a real deck to edit rather than an empty frame.

```bash
cp -r <skill>/assets/template <new-deck-folder>
cd <new-deck-folder>
npm install
npm run dev
```

Then, in order:

1. Set the headmatter at the top of `slides.md`: title, `host`, `audience`.
2. Replace the example pages in `pages/en/` with the real sections, one file per
   section, numbered so they sort (`00-intro.md`, `01-…`).
3. Point `slides.md`'s `src:` imports at those files.
4. Put BPMN models in `bpmn/` and build their tours.
5. Look at it (see **Look at what you built**), then publish.

Read `assets/template/README.md` for the per-deck settings and the directory map.

## Working on a deck that already exists

Don't re-scaffold. If the repo already has `slides.md` plus `layouts/`, `styles/` and
`components/`, it came from this template or its ancestor: add to it in place and
follow the conventions already there, which may have moved on from the template.
Check `components/` before writing a new component, because the deck probably already
has one for what you need. The template is a starting point, not a thing to re-impose
on a deck that has grown past it.

## Decide before you build

Deck work has choices that are cheap to ask about and expensive to guess wrong,
because the answer changes the markup, the content and the pacing all at once:

- Which moments should move? Name the two or three you think are worth
  animating, so the answer shapes the slides rather than arriving after them.
- Is this diagram a click-through walk with captions, or one still picture?
- Full-width diagram with the caption underneath, or text beside it?
- How long is the slot? That decides how many slides and how many clicks exist.
- Who is in the room? An architect audience will sit through a six-step tour of a
  model; an executive audience wants the one slide that states the outcome.

Ask these up front, together, before writing slides. Rewriting a tour because the
layout was wrong means rewriting every caption in it.

## The slide grammar

Full colour, type and layout rules are in `references/brand.md` — read it before
styling anything or picking a colour. The short version:

- White content slides, Sand (`--c-sand`) for section dividers and cards, square
  corners, no shadows, no gradients, no rounded "SaaS" look.
- Titles in Libertinus Serif, body in Poppins. Both are self-hosted in
  `styles/fonts/`; never add a webfont `<link>`, because a deck has to work on
  conference wifi that is actively hostile.
- Use the tokens (`var(--c-purple)`, `var(--c-orange)`). Never a raw hex in a slide.
- Layouts: `cover`, `section`, `default`, `split`, `statement`, `end`.
- Helper classes in `styles/base.css`: `.grid-2/3/4`, `.card`, `.eyebrow`,
  `.subtitle`, `.tight`, `.muted`, `.small`, `.stat`.
- One idea per slide. Three or four cards maximum. When a slide is too full the fix
  is a second slide, never smaller type — the back row is the constraint, and 18px
  body text on a 1280×720 canvas is already the floor.

The canvas is 1280×720 with 40px top and 84px bottom padding, so about 596px of
usable height. A title eats ~90px of it. Budget the rest before promising a diagram
400px of room.

## Diagrams are the point

`<BpmnDiagram>` renders a model from `bpmn/`; `<DiagramTour>` wraps it with a caption
per click. Both are in the template and already styled.

```html
<DiagramTour diagram="example-agent" height="340px" :steps="[
  { title: 'The whole picture', text: 'What is on screen before anyone clicks.' },
  { focus: ['agent'], badges: { agent: 'The LLM chooses' }, icon: 'ai-agent',
    title: 'The boundary is the tool list', text: '…' },
  { view: ['gate_refund','tool_refund'], focus: ['gate_refund','tool_refund'],
    tone: 'orange', icon: 'people-human-task', title: 'Zoom in where it matters', text: '…' },
]" />
```

Diagram tours are the most elaborate thing in the deck, but they are one level of
a bigger toolkit — see **Make it move** above and `references/interactivity.md`.

`focus` highlights and fades everything else, `view` zooms the canvas to part of a
model too big to read whole, `sequence` loops a token to show execution, `badges`
pins a label, `reveal` keeps elements hidden until their step, `tone` picks the
highlight colour.

**Read `references/bpmn-diagrams.md` before authoring a tour or touching the
components.** It covers the full step API, how to pick element ids, how to choose
`view` sets that do not slice shapes in half, how the Camunda element-template icons
get drawn, and the bpmn-js specifics that are easy to get wrong.

Two things worth knowing before you write a single step:

- **Give hand-drawn models word ids** (`tool_refund`, not `Activity_0x9f2a1`). Every
  step names them, and a tour full of generated ids is unmaintainable. Models
  exported from the Camunda Modeler keep their generated ids — list them first with
  `grep -oE '<bpmn:[a-zA-Z]+ id="[^"]*"( name="[^"]*")?' model.bpmn` and work from
  that, rather than guessing.
- **Inside those attribute strings, a straight `'` ends the string.** Use a
  typographic apostrophe (’) in any caption with "agent’s" or "can’t" in it. This
  breaks the slide loudly, which is at least easy to spot.

## Where content lives

Prose that belongs to one slide goes in the slide. Anything a component renders in a
loop — cards, steps, a glossary, a set of patterns — goes in `locales/en.ts`, typed
in `locales/types.ts`.

The payoff is not translation, although that comes free. It is that content in a
locale file can be reordered, reused on a menu slide and linked to, while content in
markup can only be read. If a deck ends up with a menu slide that jumps to detail
slides, those details have to be data. Use `routeAlias` in a slide's frontmatter and
`useSlideLink()` to jump by name rather than slide number, so links survive slides
being added or hidden.

## Look at what you built

A clean `npm run build` tells you the deck compiled. It does not tell you whether a
diagram rendered, whether a caption overflowed, or whether the model came out too
small to read. Diagrams in particular only exist once a browser runs bpmn-js.

So look at it. With `npm run dev` running:

```bash
node <skill>/scripts/shoot.mjs --out shots            # every slide, flags problems
node <skill>/scripts/shoot.mjs --out shots 4 4@2 4@3  # slide 4 at clicks 0, 2, 3
```

It prints each slide's heading, the diagram step caption, how many BPMN shapes and
icons rendered, and any diagram error — then writes PNGs. **Open the PNGs.** The
counts catch a diagram that failed to load; only your eyes catch one that is
technically present and practically unreadable. Do this before telling anyone the
deck is done, and again after changing a diagram tour.

Checking a published deck works the same way: point `--base` at the live URL.

## Publishing

`.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to
`main`, in about two minutes. Read `references/deploying.md` for the base-path trap
(`asset()`), what must stay out of a public repo, and how to verify a deploy rather
than assume it.

The one rule worth repeating here: **a deck repo is usually public, and decks
accumulate customer names, internal screenshots and unreleased details.** Check what
is in a commit before pushing it, every time.

## Optional: workshop machinery

Hands-on workshops need more than slides: challenge menus, scoring, countdown timers,
PDF handouts, a presenter navigator. None of that is in the template, because most
decks are not workshops and it would be noise.

If this deck is a hands-on workshop, read `references/workshop-addons.md`, which
describes each piece and where to lift a working implementation from.

## Gotchas

These all cost real time at least once:

- `presenter` is Slidev's own key (`presenter: dev` keeps speaker notes off the
  hosted build). The presenter's **name** goes in `host`.
- Paths built in script need `asset()` from `composables/asset.ts`, or they 404 on
  GitHub Pages, which serves the deck from `/<repo-name>/`. Static `src="/images/…"`
  attributes are rewritten by the build and are fine.
- Slidev keeps neighbouring slides in the DOM. Anything that inspects the page must
  scope to the visible slide or it reads the slide before it. `scripts/shoot.mjs`
  already does.
- `transition: fade` means a screenshot taken immediately after navigation can be a
  blank white frame. Wait through the transition; `scripts/shoot.mjs` waits 2.2s.
- Speaker notes are an HTML comment at the end of a slide, and only ever show in
  presenter mode.
- Hide a slide for one run with `hide: true` in its frontmatter, rather than deleting
  it and losing the work.

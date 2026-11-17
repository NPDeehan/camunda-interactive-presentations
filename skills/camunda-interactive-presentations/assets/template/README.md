# Camunda deck

A Slidev deck styled to Camunda brand v4.0 (light mode), with live BPMN diagrams.
Made from the `camunda-interactive-presentations` Claude skill.

## Run

```bash
npm install
npm run dev       # press "p" for presenter mode, "o" for the overview grid
npm run build     # static site into dist/
npm run export    # PDF
```

## Per-run settings

Edit the headmatter at the top of `slides.md`:

| Key | Use |
|---|---|
| `audience` | Shown on the cover. `''` for a general-audience deck. |
| `host`, `hostRole` | The presenter. Not `presenter`: Slidev owns that key for presenter mode. |
| `eventDate` | Optional, e.g. `March 4, 2027` |
| `locale` | Which `locales/<code>.ts` the components read |

Hide a slide for one run with `hide: true` in its frontmatter.

## Structure

```
slides.md         headmatter + section imports
pages/en/*.md     slide content, one file per section
locales/en.ts     component strings and any repeated content
components/       BpmnDiagram, DiagramTour, StepRow, TextReveal, Counter,
                  BrandIcon, CamundaLogo, Placeholder
composables/      asset(), useDeck(), the bpmn-js template-icon renderer
layouts/          cover, section, default, split, statement, end
styles/           brand tokens, base styles, motion defaults, bpmn-js styling, fonts
bpmn/             diagrams, rendered live by bpmn-js
public/icons/     Camunda line icons, used as <BrandIcon name="..." />
brand/            Camunda wordmark files
```

## Animation and interactivity

This is what the deck is for. Three levels, cheapest first:

- `<v-clicks>` around a list reveals it a point at a time. `styles/motion.css` gives
  every reveal in the deck a short rise rather than Slidev's abrupt default.
- `<TextReveal text="..." emphasis="..." />` animates a sentence word by word.
- `<Counter :to="94" suffix="%" />` counts a figure up instead of printing it.
- `<StepRow :steps="[...]" />` advances a sequence one stage per click — and is the
  worked example of the click-driven component pattern, so copy its shape for
  anything that has to animate.
- `<DiagramTour>` walks a BPMN model, highlighting, zooming and dimming per click.
- A shared `view-transition-name` on two consecutive slides morphs an element from
  one to the other. See `pages/en/02-motion.md` for all of these in use.

Slidev counts clicks per slide across everything on it, so when a slide has two
animated things, give the second an `at` offset equal to the clicks the first used.

## Diagrams

`<BpmnDiagram diagram="name" />` renders `bpmn/name.bpmn`; a path renders a
subfolder, e.g. `diagram="patterns/agent"`. `<DiagramTour>` wraps it with a caption
per click. See `pages/en/01-example.md` for a worked tour.

Use a typographic apostrophe (’) inside those attribute strings; a straight `'`
ends the string and breaks the slide.

## Hosting

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to
`main`. The site lives under `/<repo-name>/`, so paths built in script must go
through `asset()` from `composables/asset.ts`; static `src="/images/..."` attributes
are rewritten by the build.

If the repo is public, keep anything private out of it: set `audience: ''` before
pushing, and keep customer material in `private/` (git-ignored).

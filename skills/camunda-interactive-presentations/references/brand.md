# Camunda brand on slides

Camunda brand v4.0, light ("Enterprise") mode, as the deck template implements it.
All of these are already set up in `styles/tokens.css` and `styles/base.css` — this
file is for knowing which token to reach for and what the rules behind them are.

## Colour

Use the CSS variables. A raw hex in a slide is always a mistake: it survives a
rebrand, which is exactly what you don't want.

**Neutrals** — `--c-black` `#1b1b1b`, `--c-charcoal`, `--c-mid-gray` `#6f6f6f`,
`--c-gray`, `--c-white`, `--c-sand` `#f5f3ed`, `--c-warm-light-gray`.

**Brand families**, each with 50–900 steps:

- Orange `--c-orange` `#fc5d0d` — the accent. Bullets, the eyebrow marker, underlines,
  the one thing on a slide that should pull the eye.
- Purple `--c-purple` `#6967ff` — the primary brand colour for diagrams and emphasis.
- Green `--c-green` `#cbf05a` — secondary. Note it is a bright lime: it is unreadable
  as text on white, so use `--c-green-700`/`800` for anything with words in it.

**Status only**: `--c-success` `#00a96c` and `--c-error` `#d70000`. These mean "this
passed" or "this failed" — never decoration.

Semantic aliases: `--bg`, `--surface`, `--text`, `--text-muted`, `--line`.

Contrast is a working constraint, not a checkbox: a projector washes out everything,
and the mid-grays are already at the limit. Body text is `--text` or `--text-muted`
and nothing lighter.

## Type

- **Titles**: Libertinus Serif, `var(--font-display)`. `h1` is 53px.
- **Body**: Poppins, `var(--font-body)`, 22px base.
- **Big numbers**: Poppins Light, the `.stat` class, 64px.
- **Labels**: Poppins Medium, uppercase, letterspaced — the `.eyebrow` class.

Both fonts are self-hosted in `styles/fonts/` and declared in `styles/fonts.css`.
`slides.md` sets `fonts: { provider: none }` so Slidev never fetches a webfont. Keep
it that way; a deck that needs the internet to look right will eventually be
presented somewhere without it.

Type scale, from `styles/base.css`: `.subtitle` 27px, `.lead` 27px, body 22px,
`.small` 18px, `.xs` 13px. Card headings are 21px, card text 18px.

## Layout

The canvas is 1280×720 (16:9) with an 80px side gutter, 40px top and 84px bottom
padding — about 596px of usable height, less the ~90px a title takes.

- **Square corners.** `--radius: 0`. No rounded cards, no pill buttons.
- **No shadows, no gradients.** Flat Sand panels on white.
- White content slides; Sand for section dividers, cards and chart panels.
- The wordmark sits bottom right on content slides, placed by `slide-top.vue`. Cover,
  section and closing layouts carry their own white wordmark, so the footer skips
  them.
- Never redraw the logo. The files in `brand/` are the only correct versions, and
  `<CamundaLogo variant="black|white" />` picks between them.

### Layouts

| Layout | Use |
|---|---|
| `cover` | Title slide. Brand dome artwork, centred, reads `host`/`audience` from headmatter. |
| `section` | Section divider. Sand grid artwork with the brand orb; takes `number`, `eyebrow`, `icon`. |
| `default` | Content. `eyebrow`, `center: true` to centre the title, `bg: sand`. |
| `split` | Two columns; right column after `::right::`. Takes `ratio` and `align`. |
| `statement` | One big sentence, vertically centred. |
| `end` | Closing slide, mirrors the cover. |

### Helper classes

`.grid-2` `.grid-3` `.grid-4` for card rows. `.card` (Sand; `.card.white`, or
`.card.outline-purple|green|orange`). `.eyebrow` for the small label above a title,
with an orange square marker. `.tight` for compact lists. `.muted`, `.small`, `.xs`,
`.lead`, `.subtitle`, `.stat`, `.placeholder`.

## Icons

`public/icons/` holds the Camunda line icon set — purple stroke on a 32px grid — used
as `<BrandIcon name="process-bpmn" :size="36" />`. The name is the filename without
`.svg`; list the folder to see what exists rather than guessing a name, because a
missing icon renders as a broken image rather than an error.

There are icons for most Camunda concepts (`ai-agent`, `process-bpmn`,
`human-in-the-loop`, `guardrails-policy-enforcement`, `audit-trail`,
`observability-visibility`, `decision-monitoring`, `orchestration-masterclasses`) and
for industries and use cases. Prefer one that means the thing over one that looks
nice.

## Composition rules that matter more than the tokens

- **One idea per slide.** If it needs two, it is two slides.
- **Three or four cards**, never six. A six-card slide is read as a wall.
- **The fix for a full slide is another slide**, not smaller type. 18px is the floor.
- **Say the point in the title.** "Guardrails that can't be talked around" works;
  "Guardrails" makes the audience wait for the speaker to supply the verb.
- **Leave the bottom right clear** on content slides — the wordmark lives there.

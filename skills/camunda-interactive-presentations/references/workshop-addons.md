# Workshop add-ons

The template is a presentation deck. A hands-on workshop needs more, and none of it
is in the template because most decks are not workshops and it would be noise in
every one that isn't.

Each piece below exists, working, in the reference workshop deck:
**https://github.com/NPDeehan/agentic-orchestration-workshop**

Lift from there rather than rebuilding. Read the implementation first — each one is
small, and they all follow the same shape: content in `locales/en.ts`, a menu
component, a detail component, `routeAlias` for linking.

## Challenges

A set of exercises attendees work through, with a menu slide and one detail slide
each.

Content lives in `locales/en.ts` as a `challenges` array: `level` (1 starter, 2 core,
3 advanced), `goal`, `prompts` to try, `done` criteria with points, `connectors`
needed, an optional `hint`. `ChallengeMenu` renders the grid, `ChallengeDetail`
renders one, and `useSlideLink()` jumps between them by `routeAlias`.

Adding a challenge is an entry in the locale plus a `<ChallengeDetail id="…" />`
slide. That split is the point: the menu, the detail slides and the scoring sheet all
read the same data, so there is one place to edit.

## Scoring and judging

Points per "done when" criterion, bonuses, penalties and tie-breaks, plus a `/judge`
page for live scoring during demos: add attendees, tick criteria, watch the ranking
update, export CSV or JSON.

The important bit is the hidden prompts. `judging/hidden-prompts.ts` holds unpublished
test prompts used to check that a solution generalises rather than being tuned to the
published prompt. It is git-ignored and registered on a dev-only route, so it never
reaches a build, the hosted site or the PDF. Copy the `.example.ts` file on a fresh
clone.

If you take the judge page, take that dev-only route guard with it:

```ts
...(import.meta.env.DEV ? [{ name: 'judge', path: '/judge', component: … }] : [])
```

## Countdown timers

A `Countdown` component and a `breakout` layout for timed exercises: minutes
remaining, a "time is up" state, and a full-bleed layout that reads from the back of
a room.

## Handout PDFs

Export a subset of slides as a separate PDF — challenges as a worksheet, say, without
the breakout timers.

A slide joins a handout when its frontmatter carries `handout: <name>`; tagging the
`src:` import in `slides.md` applies it to every slide in that file.
`scripts/export-handout.mjs` works out the page numbers from the deck at export time,
so the handout keeps working when slides move. Add `"export:<name>"` to
`package.json` to wire up a new one.

## Presenter navigator

A `/nav` page (and the `n` shortcut) showing every slide as a thumbnail grouped by
section, with a filter, so you can jump to a slide mid-session without scrubbing
through the deck. Genuinely useful in any long deck, workshop or not — it is left out
of the template only to keep the starting point small.

## What to take

Take the least you need. These pieces are coupled to the workshop deck's locale shape
and will drag content types with them. For a deck that just needs a menu and detail
slides, the pattern — array in `locales`, menu component, detail component,
`routeAlias` links — is worth copying even when the code is not.

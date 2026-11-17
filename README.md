# Camunda Interactive Presentations

A Claude Code skill for building Camunda-branded presentations that **move**.

Not another slide generator. The point of this one is everything a static deck cannot
do: content that arrives a point at a time, elements that morph between slides, and —
the reason it exists — BPMN models rendered live by `bpmn-js`, so a process lights up
element by element while you talk through it, instead of sitting there as a flat
screenshot.

The output is a real site: you run it locally, click through it to present, and deploy
it to GitHub Pages as a link you can share.

> **If a deck would be just as good in Google Slides, use Google Slides.** This is for
> the talk where the diagram needs to *run*.

---

## Install

Pick whichever matches how much ceremony you want.

### As a plugin (recommended — you get updates)

```bash
claude plugin marketplace add NPDeehan/camunda-interactive-presentations
claude plugin install camunda-interactive-presentations@camunda-presentations
```

Later, when this repo moves on:

```bash
claude plugin update camunda-interactive-presentations
```

### As a plain skill (no plugin machinery)

```bash
git clone https://github.com/NPDeehan/camunda-interactive-presentations.git
cp -r camunda-interactive-presentations/skills/camunda-interactive-presentations \
      ~/.claude/skills/
```

On Windows the destination is `%USERPROFILE%\.claude\skills\`. Start a new Claude Code
session afterwards — skills are read at startup.

### For one project only

Copy the same folder into `.claude/skills/` inside a repo, and it is available to
anyone who clones it.

---

## Using it

You should not have to name the skill. Just say what you want:

- *"Make me a deck about agentic orchestration for CamundaCon."*
- *"Add a slide walking through this BPMN model step by step."*
- *"Deploy this deck to GitHub Pages."*

Claude picks the skill up from the description and takes it from there. It will scaffold
from the bundled starter template, which already has the brand tokens, the fonts, the
layouts, the icon set and the animation and diagram components wired together — so the
first `npm run dev` gives you a correctly branded deck rather than a blank page.

**Requirements:** Node 22+ and npm. Nothing else.

---

## What's in the box

```
skills/camunda-interactive-presentations/
├── SKILL.md                  the instructions Claude follows
├── references/
│   ├── interactivity.md      animation, morphing, the "Google Slides test"
│   ├── bpmn-diagrams.md      rendering and highlighting models with bpmn-js
│   ├── brand.md              Camunda brand v4 light: tokens, type, spacing
│   ├── deploying.md          GitHub Pages, base paths, the deploy workflow
│   └── workshop-addons.md    optional: exercises, judging, multi-language
├── scripts/
│   └── shoot.mjs             screenshots a running deck, so Claude can check its work
└── assets/template/          a complete, runnable starter deck
```

The screenshot script matters more than it looks. A deck that compiles is not a deck
that *looks right*, and the skill is built around actually looking at the rendered
slide rather than trusting the build.

---

## Brand assets

The template bundles the Camunda logo, the line-icon set and the brand artwork so that
decks come out on-brand without hunting through Brandfolder. Those assets belong to
Camunda Services GmbH and are not licensed for general reuse — see [LICENSE](LICENSE).
The code is MIT; the fonts are OFL 1.1 and ship with their licences.

If you are outside Camunda and want the machinery without the branding, replace
`brand/`, `public/brand/`, `public/icons/` and the colour tokens in `styles/tokens.css`.

---

## Before you publish

```bash
python scripts/check-metadata.py
claude plugin validate .
```

Run both. They catch different things: `claude plugin validate` checks the plugin
manifests but **not** the `SKILL.md` description length, so a skill can validate
cleanly and still be rejected on upload with *"field 'description' in SKILL.md must be
at most 1024 characters"*. The script catches that, and the unquoted-colon trap that
makes YAML frontmatter fail to parse silently.

## Contributing

Improvements are welcome, particularly new layouts and new diagram interactions. The
one thing to be careful about: **never commit customer names, customer process models,
or anything exported from a real cluster.** Models from real clusters routinely carry
hostnames, cluster ids and occasionally credentials. Check before you push.

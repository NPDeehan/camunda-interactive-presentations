# Publishing a deck

## GitHub Pages

`.github/workflows/deploy.yml` ships with the template. On every push to `main` it
builds the deck and publishes it to GitHub Pages, taking about two minutes.

To turn it on for a new repo: push the repo to GitHub, then in **Settings → Pages**
set **Source** to **GitHub Actions**. The site lands at
`https://<owner>.github.io/<repo>/`.

The workflow passes `--base /<repo-name>/` to the build, so the base path follows the
repo name automatically and nothing needs editing when you create a new deck.

## The base-path trap

Because the deck is served from `/<repo-name>/` rather than `/`, absolute paths break
in a way that works perfectly on your machine and 404s only once deployed.

- Static attributes — `<img src="/images/thing.png">` — are rewritten by the build.
  These are fine.
- Paths built in script are **not** rewritten. `` `/icons/${name}.svg` `` in a Vue
  component resolves against the domain root in production and 404s.

Anything assembled in script goes through `asset()`:

```ts
import { asset } from '../composables/asset'
asset(`/icons/${name}.svg`)   // -> /<repo-name>/icons/foo.svg
```

`BrandIcon` already does this. If you write a component that builds a path, do the
same. This is the single most common way a deck that looked finished breaks on the
hosted site.

## Public repo hygiene

Deck repos are usually public, and decks accumulate things that should not be:
customer names, screenshots of internal tooling, unreleased roadmap, pricing,
anything a colleague shared in confidence.

Before the first push, and before every push after that, look at what is actually in
the commit. Specifically:

- **Set `audience: ''` in `slides.md`** before pushing. Keep the tailored version
  local. A customer name on a public cover slide is the easiest mistake to make here
  and the most awkward to explain.
- **Keep private material in `private/`**, which the template's `.gitignore` already
  excludes, and reference it from slides only through files you have checked.
- **Check BPMN models** exported from a real cluster: they can carry credentials,
  internal hostnames, cluster ids and real customer names in element names. Grep a
  model before committing it:
  ```bash
  grep -oE 'source="[^"]*"|name="[^"]*"|https?://[^"<]+' model.bpmn | sort -u
  ```
- **Speaker notes are safe** — `presenter: dev` in the headmatter keeps presenter
  mode and notes out of the hosted build. They are still in the repo, though, so
  anything in a note is public if the repo is.

If a deck genuinely cannot be public, make the repo private and use a different
hosting route; don't try to publish selectively from a public repo.

## Verify the deploy

A green workflow means the build succeeded, not that the deck is right. Confirm the
actual site:

```bash
gh run watch <run-id> --exit-status     # wait for the deploy
node <skill>/scripts/shoot.mjs --base https://<owner>.github.io/<repo> --out live 4 4@2
```

Checking the live site catches exactly the class of bug that local dev hides: missing
assets, base-path 404s, and fonts that were being served from your own cache.

## PDF export

```bash
npm run export        # PDF next to the deck
npm run export:png    # one PNG per slide, into dist-png/
```

Export needs the `playwright-chromium` browser binary, which `npm install` fetches
unless `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` is set — the deploy workflow sets it,
because the site build needs no browser.

Exports render every slide fully revealed, so a click-through diagram tour exports as
its final state. If a tour's last step is a zoomed-in view, that is what lands in the
PDF; end tours on a whole-model step when the PDF matters as a handout.

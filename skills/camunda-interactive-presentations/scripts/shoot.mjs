#!/usr/bin/env node
/**
 * Screenshot slides from a running Slidev dev server, so you can look at what you
 * built instead of trusting that it compiled.
 *
 * A clean `slidev build` proves almost nothing about a deck: diagrams render in the
 * browser, text overflows in the browser, and a diagram that is technically present
 * can still be three pixels tall. This script is the shortest path from "it built"
 * to "I have seen it".
 *
 * Run it from the deck's root, with `npm run dev` already running:
 *
 *   node <skill>/scripts/shoot.mjs --out shots              # every slide, reports problems
 *   node <skill>/scripts/shoot.mjs --out shots 4 4@2 4@3    # slide 4 at clicks 0, 2 and 3
 *   node <skill>/scripts/shoot.mjs --out shots intro@1      # by routeAlias
 *   node <skill>/scripts/shoot.mjs --port 3044 --out shots
 *
 * For each shot it prints the heading, the diagram caption, how many BPMN shapes and
 * template icons rendered, and any "Diagram not found" error, then writes a PNG. Open
 * the PNGs. The numbers catch a diagram that failed to load; only your eyes catch a
 * diagram that is unreadable.
 */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Resolve playwright from the DECK's node_modules (cwd), not the skill's, so the
// script can live in the skill folder and still run against any deck.
const req = createRequire(resolve(process.cwd(), 'package.json'))
let chromium
for (const pkg of ['playwright-chromium', 'playwright']) {
  try { ({ chromium } = req(pkg)); break }
  catch { /* try the next one */ }
}
if (!chromium) {
  console.error('Could not load playwright from this deck. Run `npm install` first;\n'
    + 'the template lists playwright-chromium as a devDependency.')
  process.exit(1)
}

const argv = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`)
  return i === -1 ? fallback : argv[i + 1]
}
const port = flag('port', '3030')
const base = flag('base', `http://localhost:${port}`).replace(/\/$/, '')
const out = resolve(flag('out', 'shots'))
const targets = argv.filter((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'))

mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const noise = /Wake Lock|@server-reactive/
page.on('pageerror', e => { if (!noise.test(e.message)) console.log('  PAGE ERROR:', e.message) })
page.on('console', m => {
  if (m.type() === 'error' && !noise.test(m.text())) console.log('  CONSOLE:', m.text().slice(0, 200))
})

/**
 * Read only the slide that is actually on screen. Slidev keeps neighbouring slides in
 * the DOM, so a plain document.querySelector('h1') happily returns the previous
 * slide's heading and you end up reviewing the wrong slide.
 */
const probe = () => page.evaluate(() => {
  const vis = [...document.querySelectorAll('.slidev-page')].find((e) => {
    const r = e.getBoundingClientRect()
    return r.width > 100 && Math.abs(r.left) < 50 && getComputedStyle(e).display !== 'none'
  })
  if (!vis) return null
  const frame = vis.querySelector('.bpmn-frame')
  return {
    h1: vis.querySelector('h1')?.textContent?.trim() || '',
    cap: vis.querySelector('.cap-title')?.textContent?.trim() || '',
    shapes: frame ? frame.querySelectorAll('.djs-shape').length : 0,
    icons: frame ? frame.querySelectorAll('.bpmn-template-icon').length : 0,
    diagramError: frame?.querySelector('.placeholder')?.textContent?.trim() || '',
    overflow: vis.scrollHeight > vis.clientHeight + 4,
  }
})

async function shoot(slide, clicks, label) {
  const url = `${base}/${slide}${clicks ? `?clicks=${clicks}` : ''}`
  await page.goto(url, { waitUntil: 'networkidle' })
  // The deck's default `transition: fade` means the first painted frame can be blank.
  // Waiting through it is the difference between a screenshot and a white rectangle.
  await page.waitForTimeout(2200)
  let r = await probe()
  if (!r) {
    // The dev server compiles a slide's components the first time it is visited, and
    // a cold slide can still be mounting. Give it one slower second chance rather
    // than reporting a perfectly good slide as broken.
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForTimeout(4000)
    r = await probe()
  }
  const file = `${out}/${label}.png`
  await page.screenshot({ path: file })
  if (!r) { console.log(`${label}: no visible slide`); return null }
  const bits = [`"${r.h1}"`]
  if (r.cap) bits.push(`step: ${r.cap}`)
  if (r.shapes) bits.push(`shapes=${r.shapes} icons=${r.icons}`)
  if (r.diagramError) bits.push(`DIAGRAM ERROR: ${r.diagramError}`)
  if (r.overflow) bits.push('CONTENT OVERFLOWS THE SLIDE')
  console.log(`${label}: ${bits.join(' | ')}`)
  return r
}

if (targets.length) {
  for (const t of targets) {
    const [slide, clicks = '0'] = t.split('@')
    await shoot(slide, Number(clicks), `${slide.replace(/\W+/g, '-')}-${clicks}`)
  }
}
else {
  // Ask the deck how long it is. Navigating past the last slide clamps to it rather
  // than erroring, so there is no "ran off the end" signal to detect.
  await page.goto(`${base}/1`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)
  const total = await page.evaluate(() => {
    const nav = window.__slidev__?.nav
    return nav ? (nav.total?.value ?? nav.total) : 0
  })
  if (!total) {
    console.error(`No deck found at ${base}. Is \`npm run dev\` running on this port?`)
    await browser.close()
    process.exit(1)
  }
  console.log(`${total} slides\n`)

  const problems = []
  for (let no = 1; no <= total; no++) {
    const r = await shoot(no, 0, `slide-${String(no).padStart(2, '0')}`)
    if (!r) problems.push(`slide ${no}: did not render`)
    else if (r.diagramError || r.overflow) problems.push(`slide ${no}: ${r.diagramError || 'content overflows'}`)
  }
  console.log(problems.length ? `\nProblems:\n  ${problems.join('\n  ')}` : '\nNo broken diagrams or overflowing slides found.')
}

console.log(`\nPNGs in ${out} — open them.`)
await browser.close()

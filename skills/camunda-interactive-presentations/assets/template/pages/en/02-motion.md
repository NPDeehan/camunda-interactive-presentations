---
layout: statement
eyebrow: Example
---

# <TextReveal text="Agents decide. The process still runs." emphasis="still runs" />

<p class="lead" style="margin-top:26px">
A statement slide where the sentence arrives word by word. A slide tool can fade the
whole text box in; it cannot move the words inside it independently.
</p>

---
eyebrow: Example
# Opt into morphing on the slide you move FROM: going forward, Slidev reads the
# transition from the slide being left. The deck default stays `fade`, because a
# global view-transition blanks the screen when you jump to a slide that has not
# rendered yet -- see references/interactivity.md.
transition: view-transition
---

# Numbers that land

<div class="grid-3" style="margin-top:40px">
  <div style="view-transition-name: hero-stat">
    <Counter :to="94" suffix="%" label="of runs finished without a human" />
  </div>
  <Counter :to="1.8" :decimals="1" suffix="s" label="median time to first tool call" :at="1" />
  <Counter :to="12" prefix="×" label="cheaper than the manual path" :at="2" />
</div>

<p class="small muted" style="margin-top:36px">
Each figure counts up rather than appearing. The first one is also tagged for the
next slide.
</p>

---
eyebrow: Example
---

# <span style="view-transition-name: hero-stat"><Counter :to="94" suffix="%" instant /></span> is the number to beat

<p class="subtitle" style="margin-top:20px">
That stat did not fade out and fade back in. The browser moved it — same element,
new size and position on a new slide. This is the one thing a slide tool cannot fake.
</p>

<div class="grid-3 stagger" style="margin-top:30px">
  <div class="card"><h3>Same element</h3><p>Tagged with a shared view-transition-name on both slides.</p></div>
  <div class="card"><h3>Browser-driven</h3><p>The View Transitions API interpolates position, size and shape.</p></div>
  <div class="card"><h3>No duplication</h3><p>Nothing is copied or re-animated by hand.</p></div>
</div>

# Animation and interactivity

This is the reason to build a deck as code rather than as slides. A static deck can
be made in a tenth of the time in PowerPoint, and if that is all you deliver, you
have spent the extra effort for nothing.

What this setup buys is that things can **move**, **respond** and **be driven live**.
The job when building a deck is to find the moments where that carries meaning, and
build them.

- [What moving actually buys you](#what-moving-actually-buys-you)
- [The four levels](#the-four-levels)
- [Level 1: click-revealed content](#level-1-click-revealed-content)
- [Level 2: click-driven components](#level-2-click-driven-components)
- [Level 3: ambient motion](#level-3-ambient-motion)
- [Level 4: live and interactive](#level-4-live-and-interactive)
- [Restraint](#restraint)
- [Clicks and how they add up](#clicks-and-how-they-add-up)

## What moving actually buys you

Three concrete things, worth naming because they are what you are trading effort for:

**Attention control.** Everything visible on a slide competes. Revealing one piece at
a time means the room is looking at the thing being said instead of reading ahead to
the last bullet.

**Showing change over time.** Some ideas *are* a transition: scattered tasks becoming
a connected process, a request moving through stages, an agent choosing a different
tool on each pass. A static picture of a change is a picture of neither state. The
movement is the content.

**Pacing.** Each click is a beat you can speak into. A slide that arrives whole gives
the presenter nothing to work with; a slide that unfolds gives them a rhythm.

## The four levels

Reach for the cheapest one that does the job.

| Level | What | Cost |
|---|---|---|
| 1 | `<v-clicks>` around a list, `v-click` on an element | one line |
| 2 | a Vue component that reads `$clicks` and animates with CSS | ~60 lines |
| 3 | ambient motion on a timer, running on its own | a few lines inside a level-2 component |
| 4 | something the presenter or viewer genuinely interacts with | a real component |

## Level 1: click-revealed content

Wrap a list and each item lands on its own click:

```html
<v-clicks>

- First point
- Second point

</v-clicks>
```

`v-click` does the same for a single element, and `v-click.hide` removes one instead
of adding it. `v-after` puts something on the same click as the previous reveal.

Use this for any list of more than two items that you intend to talk through. It
costs one line and it is the difference between the room listening and the room
reading.

`styles/motion.css` replaces Slidev's default reveal — `all 0.1s ease`, which lands
content abruptly — with a short rise on a shared easing curve, so every reveal in the
deck moves the same way without any slide asking for it. That file also holds the
title entrance, the `.stagger` helper for a card row, and a `prefers-reduced-motion`
block that stills the whole deck for anyone who needs it.

## Level 2: click-driven components

The house pattern, and the one worth learning properly. `StepRow.vue` in the template
is the worked example; `BpmnDiagram` and `DiagramTour` are the elaborate ones.

The shape is always the same:

```ts
const { $clicks, $clicksContext } = useSlideContext()

// Tell Slidev how many clicks you need, so the slide advances with you and the
// presenter's progress is honest. delta: 0 means "these clicks are mine".
const key = `thing-${Math.random().toString(36).slice(2)}`
$clicksContext?.register(key, { max: props.at + steps.length - 1, delta: 0 })
onBeforeUnmount(() => $clicksContext?.unregister(key))

// Derive one number. Everything in the template keys off it.
const step = computed(() =>
  Math.max(0, Math.min(steps.length - 1, ($clicks.value ?? 0) - props.at)))
```

Then let CSS do the moving. Bind a class or a style, put a `transition` on the
property, and the browser animates between states — including backwards, for free,
when the presenter clicks back:

```html
<div class="stage" :class="state(i)" :style="{ transitionDelay: `${i * 60}ms` }">
```

```css
.stage { transition: opacity 380ms ease, transform 380ms cubic-bezier(.4, 0, .2, 1); }
.stage.next { opacity: 0; transform: translateY(10px); }
```

Three things that make this look deliberate rather than generic:

- **Transition `transform` and `opacity`**, not `top`/`left`/`width`. They are the two
  properties the browser can animate without re-laying-out the page, so they stay
  smooth on a tired conference laptop driving a projector.
- **Stagger with `transition-delay`.** Items arriving 60ms apart read as one
  considered movement; all at once reads as a glitch.
- **Give the `at` prop a home.** When a slide has two animated things, the second one
  starts at `at: <clicks the first one used>`, so they take turns.

Always `unregister` on unmount. Slidev keeps neighbouring slides alive, and a
component that keeps its clicks registered after you leave will add phantom clicks to
the slide you are on.

### Animating text

Text is where a deck most often looks generic, because a reveal is the only thing a
slide tool offers. Two components go further:

`<TextReveal>` reveals a line **word by word**, each word rising out of its own mask,
with an optional emphasis colour:

```html
<TextReveal text="Agents decide. The process still runs." emphasis="still runs" />
<TextReveal text="..." :at="1" />   <!-- hold until a click -->
```

A slide tool can fade the whole text box; it cannot move the words inside it. Use it
on the one line per section that carries the argument — a statement slide, a section
opener — and nowhere else, or the deck turns into a karaoke machine.

`<Counter>` counts a figure up instead of printing it, which buys the room the two
seconds it needs to take a number in:

```html
<Counter :to="94" suffix="%" label="of runs finished without a human" />
<Counter :to="1.8" :decimals="1" suffix="s" :at="1" />
<Counter :to="94" suffix="%" instant />   <!-- for a figure morphing in from another slide -->
```

A counter with `at` stays hidden until its click rather than sitting at zero, because
a nought that has not started counting reads as something broken.

### Morphing between slides

The deck sets `transition: view-transition` in its headmatter. Give an element the
same `view-transition-name` on two consecutive slides and the browser animates it
from its old position and size to its new one — the same idea physically moving to
its new place, rather than one thing fading out while another fades in.

```html
<!-- slide one: the figure, large, in a row of stats -->
<div style="view-transition-name: hero-stat">
  <Counter :to="94" suffix="%" label="of runs finished without a human" />
</div>

<!-- slide two: the same figure, now part of the heading -->
# <span style="view-transition-name: hero-stat"><Counter :to="94" suffix="%" instant /></span> is the number to beat
```

This is the clearest "could not be a slide deck" moment available, and it is three
lines of markup. Worth spending on the one transition in a talk that carries the
argument — the before-and-after, the zoom from detail to context.

Four things to get right:

- **Set it per slide, not for the whole deck**, on the slide you move *from* —
  going forward, Slidev reads the transition from the slide being left. This matters
  more than it sounds: see the warning below.
- **A name must be unique on screen.** One pairing per name.
- **Do not re-animate the thing that morphed.** A counter that counts again on
  arrival gives away that it is a new element; pass `instant`.
- **The page cross-fade is kept short** (240ms in `styles/motion.css`) because while
  it runs, both slides' text is on screen at once and doubled text is unreadable. The
  morphing element gets the long duration instead.

> **Do not make `view-transition` the deck default.** It is excellent moving between
> adjacent slides, which is almost all of presenting. But a jump to a slide that has
> not rendered yet — a menu card that links to a detail slide further along, and
> especially one carrying a BPMN diagram — snapshots an empty destination and shows a
> blank screen for the length of the transition. Plain `fade` cross-fades the two
> slides instead and handles that case cleanly. So keep `fade` as the deck default
> and opt a specific slide into `view-transition` where you have built a morph. This
> is measured behaviour, not caution: the same jump was captured both ways.

## Level 3: ambient motion

Motion that runs on its own, without clicks, because the thing being shown is
continuous. The deck uses this for a BPMN `sequence` — a token walking the tools on a
loop, to show that the agent picks an order rather than following one.

```ts
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { timer = setInterval(tick, 1100) })
onBeforeUnmount(() => { if (timer) clearInterval(timer) })
```

Always clear the timer on unmount — otherwise it keeps running for every slide the
presenter visits afterwards, and a deck slowly turns into a space heater.

Use this only where the loop *is* the idea. Something moving for its own sake pulls
the eye away from whatever is being said.

## Level 4: live and interactive

Where this setup stops being a slide deck. Because every slide is a Vue app, a slide
can hold real state and real behaviour: a menu that jumps to a detail slide and back,
a diagram the presenter can pan and zoom while answering a question, a form that
computes something in front of the room, a live countdown, a component that fetches
and displays something real.

The reference workshop deck has several — a clickable challenge menu, a scoring sheet
that ranks teams as criteria are ticked, a presenter navigator — and
`references/workshop-addons.md` says where they are.

This is the level worth proposing when the deck has a natural "let me show you"
moment in it. It is also the level where you should check the presenter actually
wants to depend on something working live in front of an audience.

## The Google Slides test

Before shipping an animated slide, ask: **could Google Slides do this?**

It can fade a text box in. It can reveal bullets one at a time. It can cross-fade
between slides. If that is all a slide does, the animation is not the reason anyone
is looking at a browser — it is decoration on top of a deck that should have been
made in a slide tool.

What it cannot do, and what this setup is for:

| Google Slides can | Only this can |
|---|---|
| fade a text box in | animate the words inside it independently |
| show a number | count it up, with easing |
| cross-fade two slides | morph an element from its place on one slide to its place on the next |
| build a diagram out of shapes | render a real `.bpmn` file and light up its elements |
| animate on a fixed timeline | react to clicks, state, data and the room |
| play a loop as a video | run a loop that is driven by the model it is describing |

Each deck should have at least one moment on the right-hand column. Not every slide
— most slides are text and should stay text — but the deck needs the moment where it
is obvious why it was built this way.

## Restraint

All of the above is in service of the argument, not decoration. Three rules that keep
it honest:

**Motion must mean something.** If you cannot say what a movement tells the audience,
delete it. Slide transitions, bouncing logos and things that fly in from the side are
noise, and the deck's `transition: fade` is deliberately the quietest option.

**Never animate the punchline away.** The thing you want remembered should be the
thing left on screen at the end, held still.

**Count the clicks against the clock.** Every click is a beat the presenter has to
fill. A 20-minute slot does not have room for 60 of them. If a slide needs more than
about six, it is two slides.

A useful test: if you removed the animation, would the slide still make sense but be
worse? Then the animation is doing its job. If it would be exactly as good, cut it.

## Clicks and how they add up

Slidev counts clicks per slide across everything on it. `<v-clicks>` items, a
`DiagramTour`'s steps and a `StepRow`'s stages all draw from the same sequence, in
registration order.

So when a slide has more than one animated thing, give the later ones an `at` offset
equal to the number of clicks everything before them consumed. Getting this wrong
shows up as one component sitting on its last step while another is still going —
which is exactly the sort of thing you only notice by clicking through the slide in a
browser, which is why the verification loop in SKILL.md matters more here than
anywhere else in the deck.

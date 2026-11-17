<script setup lang="ts">
/**
 * A row of stages that advances one step per click: the connecting line grows, the
 * current stage lifts and colours, the ones behind it settle back as "done".
 *
 * Use it for a journey, a pipeline, a maturity curve, a phased rollout — anywhere
 * you would otherwise have put four static boxes and talked over them. The movement
 * is the point: the audience sees where they are in the sequence instead of being
 * told, and you get a natural beat to speak into between stages.
 *
 *   <StepRow :steps="[
 *     { title: 'Pilot', text: 'One process, one team' },
 *     { title: 'Scale', text: 'Shared patterns' },
 *   ]" />
 *
 * This is also the worked example of the house pattern for animated slide
 * components — see references/interactivity.md. The shape is always the same:
 * register the clicks you need, derive a step number, and let CSS transitions do
 * the moving.
 */
import { computed, onBeforeUnmount } from 'vue'
import { useSlideContext } from '@slidev/client'

interface Step { title: string; text?: string; icon?: string }

const props = withDefaults(defineProps<{
  steps: Step[]
  /** click offset, when something earlier on the slide uses the first clicks */
  at?: number
  /** show every stage from the start and only move the highlight, rather than revealing */
  preview?: boolean
}>(), { at: 0, preview: false })

// Tell Slidev how many clicks this component needs, so the slide advances with it
// and the presenter's progress bar is honest. delta: 0 means "these are my clicks".
const { $clicks, $clicksContext } = useSlideContext()
const key = `steprow-${Math.random().toString(36).slice(2)}`
$clicksContext?.register(key, { max: props.at + props.steps.length - 1, delta: 0 })
onBeforeUnmount(() => $clicksContext?.unregister(key))

/** which stage is current: 0 before any click, clamped to the last one */
const current = computed(() =>
  Math.max(0, Math.min(props.steps.length - 1, ($clicks.value ?? 0) - props.at)))

const state = (i: number) =>
  i < current.value ? 'done' : i === current.value ? 'now' : 'next'

const GAP = 20
const DOT = 14

/**
 * Stop the travelled line exactly under the current dot. The dots sit at the left
 * edge of their grid column, so the line has to account for the column gaps too —
 * a naive `current / (steps - 1)` overshoots by one gap per stage, which reads as
 * sloppy at exactly the moment the audience is looking at it.
 */
const fillWidth = computed(() => {
  const n = props.steps.length
  const cols = `(100% - ${(n - 1) * GAP}px) / ${n}`
  return `calc(${cols} * ${current.value} + ${GAP * current.value + DOT / 2}px)`
})

/** stagger the reveal so stages arrive in reading order rather than all at once */
const style = (i: number) => ({ transitionDelay: `${i * 60}ms` })
</script>

<template>
  <div class="steprow" :class="{ preview }" :style="{ '--count': steps.length }">
    <div class="track"><div class="fill" :style="{ width: fillWidth }" /></div>
    <div class="stages">
      <div v-for="(s, i) in steps" :key="i" class="stage" :class="state(i)" :style="style(i)">
        <div class="dot" />
        <BrandIcon v-if="s.icon" :name="s.icon" :size="30" class="ico" />
        <div class="title">{{ s.title }}</div>
        <div v-if="s.text" class="text">{{ s.text }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.steprow { position: relative; padding-top: 26px; }

/* the line the stages sit on, and the part of it already travelled */
.track { position: absolute; top: 32px; left: 0; right: 0; height: 2px; background: var(--c-warm-light-gray); }
.fill { height: 100%; background: var(--c-orange); transition: width 520ms cubic-bezier(.4, 0, .2, 1); }

/* gap must match GAP in the script, which positions the travelled line */
.stages { display: grid; grid-template-columns: repeat(var(--count), 1fr); gap: 20px; }
.stage {
  padding-top: 26px;
  transition: opacity 380ms ease, transform 380ms cubic-bezier(.4, 0, .2, 1);
}

/* the dot that rides the line */
.dot {
  position: absolute; top: 26px; width: 14px; height: 14px;
  background: var(--c-warm-light-gray);
  transition: background 320ms ease, transform 320ms cubic-bezier(.34, 1.3, .64, 1);
}
.stage.done .dot { background: var(--c-orange); }
.stage.now .dot { background: var(--c-orange); transform: scale(1.45); }

/* not reached yet: present but receded, so the shape of the whole is visible */
.stage.next { opacity: 0.32; transform: translateY(4px); }
.steprow:not(.preview) .stage.next { opacity: 0; transform: translateY(10px); }

.stage.done { opacity: 0.55; }
.stage.now { opacity: 1; }

.ico { margin-bottom: 8px; }
.title { font-weight: 500; font-size: 21px; line-height: 1.25; margin-bottom: 4px; }
.stage.now .title { color: var(--c-black); }
.text { font-size: 17px; line-height: 1.35; color: var(--text-muted); }
</style>

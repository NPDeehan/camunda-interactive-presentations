<script setup lang="ts">
/**
 * A number that counts up to its value instead of appearing at it.
 *
 * Worth doing because a stat that moves is a stat the room actually registers —
 * the motion buys you the two seconds people need to take the figure in, and it is
 * the kind of thing a slide tool cannot do at all. Keep it for figures that carry
 * weight; a counter on every number is noise.
 *
 *   <Counter :to="94" suffix="%" />
 *   <Counter :to="1.8" :decimals="1" suffix="s" label="median response" :at="1" />
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSlideContext } from '@slidev/client'

const props = withDefaults(defineProps<{
  to: number
  from?: number
  prefix?: string
  suffix?: string
  decimals?: number
  /** caption under the figure */
  label?: string
  /** hold until this click; omit to run as soon as the slide opens */
  at?: number
  duration?: number
  /**
   * Render the final value immediately, without counting. Use this when the figure
   * is morphing in from another slide: re-running the count gives away that this is
   * a new element, and breaks the illusion that the same number moved.
   */
  instant?: boolean
}>(), { from: 0, decimals: 0, duration: 1100, instant: false })

const { $clicks, $clicksContext } = useSlideContext()
const key = `counter-${Math.random().toString(36).slice(2)}`
if (props.at != null) {
  $clicksContext?.register(key, { max: props.at, delta: 0 })
  onBeforeUnmount(() => $clicksContext?.unregister(key))
}
const armed = computed(() => props.at == null || ($clicks.value ?? 0) >= props.at)

const value = ref(props.from)
let raf = 0

/** ease out, so the number decelerates into its final value rather than stopping dead */
const ease = (t: number) => 1 - (1 - t) ** 3

function run() {
  cancelAnimationFrame(raf)
  const t0 = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / props.duration)
    value.value = props.from + (props.to - props.from) * ease(p)
    if (p < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

onMounted(() => { if (props.instant) value.value = props.to; else if (armed.value) run() })
// Re-run when the click arrives, and reset if the presenter clicks back, so the
// figure lands again rather than sitting there already spent.
watch(armed, (on) => {
  if (props.instant) { value.value = props.to; return }
  if (on) run()
  else { cancelAnimationFrame(raf); value.value = props.from }
})
onBeforeUnmount(() => cancelAnimationFrame(raf))

const shown = computed(() => value.value.toFixed(props.decimals))
</script>

<template>
  <div class="counter" :class="{ armed }">
    <div class="figure stat">
      <span v-if="prefix" class="affix">{{ prefix }}</span><span class="num">{{ shown }}</span><span v-if="suffix" class="affix">{{ suffix }}</span>
    </div>
    <div v-if="label" class="label">{{ label }}</div>
  </div>
</template>

<style scoped>
.counter {
  display: flex; flex-direction: column; gap: 6px;
  /* Held back until its click. Showing a 0 that has not started counting yet looks
     like something failed, rather than like something is coming. */
  opacity: 0; transform: translateY(10px);
  transition: opacity 420ms var(--ease-enter), transform 420ms var(--ease-enter);
}
.counter.armed { opacity: 1; transform: none; }
/* tabular figures stop the number jittering sideways as the digits change */
.num { font-variant-numeric: tabular-nums; }
.affix { color: var(--c-orange); }
.label { font-size: 18px; line-height: 1.3; color: var(--text-muted); max-width: 22ch; }
</style>

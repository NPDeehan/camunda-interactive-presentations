<script setup lang="ts">
/**
 * Reveals a line of text word by word, each word rising out of a mask.
 *
 * A slide tool can fade a whole text box in. It cannot animate the words inside it
 * independently, which is what makes this read like the sentence is being spoken
 * rather than switched on. Use it on the one line per section that carries the
 * argument — a statement slide, a section opener, the sentence you want remembered.
 *
 *   <TextReveal text="Agents decide. The process still runs." />
 *   <TextReveal text="..." emphasis="still runs" :at="1" />
 *
 * Overusing it turns a deck into a karaoke machine. One line per section is plenty.
 */
import { computed, onBeforeUnmount } from 'vue'
import { useSlideContext } from '@slidev/client'

const props = withDefaults(defineProps<{
  text: string
  /** words to colour as the emphasis, given as a substring of `text` */
  emphasis?: string
  /** hold until this click; omit to run as soon as the slide opens */
  at?: number
  /** gap between words, in ms */
  stagger?: number
}>(), { stagger: 55 })

const { $clicks, $clicksContext } = useSlideContext()
const key = `reveal-${Math.random().toString(36).slice(2)}`
if (props.at != null) {
  $clicksContext?.register(key, { max: props.at, delta: 0 })
  onBeforeUnmount(() => $clicksContext?.unregister(key))
}
const shown = computed(() => props.at == null || ($clicks.value ?? 0) >= props.at)

/** split into words, marking the ones inside `emphasis` so they can be coloured */
const words = computed(() => {
  const hit = props.emphasis ? props.text.indexOf(props.emphasis) : -1
  const from = hit
  const to = hit >= 0 ? hit + props.emphasis!.length : -1
  const out: { word: string; key: boolean }[] = []
  let i = 0
  for (const word of props.text.split(/\s+/)) {
    const at = props.text.indexOf(word, i)
    i = at + word.length
    out.push({ word, key: hit >= 0 && at >= from && at < to })
  }
  return out
})
</script>

<template>
  <span class="reveal" :class="{ shown }">
    <!-- Each word gets its own mask, so it rises independently of its neighbours.
         The space between masks is a real text node rather than a margin: that way a
         wrapped line starts flush instead of indented, and copied text keeps its
         spaces. -->
    <template v-for="(w, i) in words" :key="i"><span class="mask"><span
      class="word" :class="{ key: w.key }"
      :style="{ transitionDelay: `${i * stagger}ms` }">{{ w.word }}</span></span>{{ i < words.length - 1 ? ' ' : '' }}</template>
  </span>
</template>

<style scoped>
.reveal { display: inline; }

/* the mask is what makes a word rise out of nothing rather than fade in place */
.mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
  padding-bottom: 0.12em;
  margin-bottom: -0.12em;
}

.word {
  display: inline-block;
  transform: translateY(105%);
  transition: transform 620ms var(--ease-enter, cubic-bezier(0.22, 0.61, 0.36, 1));
}
.shown .word { transform: none; }

.word.key { color: var(--c-orange); }

@media (prefers-reduced-motion: reduce) {
  .word { transform: none; transition: none; }
}
</style>

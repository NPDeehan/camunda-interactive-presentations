import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { getLocale } from '../locales'

/**
 * Per-deck settings, read from the headmatter at the top of slides.md:
 *   audience        who this run is for, shown on the cover; empty for a general deck
 *   host, hostRole  the person presenting
 *   eventDate       optional date on the cover
 *   locale          which locales/<code>.ts the components read their strings from
 *
 * Keeping these in the headmatter rather than in the slides is what lets you give the
 * same deck to a different audience by editing one block, with nothing to hunt for in
 * the content.
 *
 * The presenter's name is `host`, not `presenter`, because Slidev owns `presenter` as
 * its presenter-mode switch (`presenter: dev` keeps notes off the hosted build). Put a
 * name in that key and you are fighting Slidev for it.
 */
export function useDeck() {
  const { $slidev } = useSlideContext()
  const cfg = computed(() => ($slidev?.configs ?? {}) as Record<string, any>)
  const t = computed(() => getLocale(cfg.value.locale))

  const audience = computed(() => (cfg.value.audience || '').trim())

  return {
    cfg,
    t,
    audience,
    /** the audience name when there is one, otherwise whatever you pass as a fallback */
    audienceOr: (fallback: string) => audience.value || fallback,
    host: computed(() => cfg.value.host || ''),
    hostRole: computed(() => cfg.value.hostRole || ''),
    eventDate: computed(() => cfg.value.eventDate || ''),
  }
}

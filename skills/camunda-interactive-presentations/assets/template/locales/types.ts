export type Tone = 'orange' | 'purple' | 'green'

/**
 * Component strings live here rather than in the slides so that a second language
 * is a copy of this file, not a rewrite of every component. Add your deck's own
 * content types alongside `ui` as the deck grows: anything a component renders in a
 * loop (cards, steps, a glossary) belongs here, where it can be translated and
 * reused, while the slides keep only layout and prose.
 */
export interface Locale {
  ui: Record<string, string>
}

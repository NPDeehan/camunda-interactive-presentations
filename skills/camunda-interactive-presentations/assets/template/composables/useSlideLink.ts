import { useNav } from '@slidev/client'

/**
 * Jump to a slide by the `routeAlias` in its frontmatter instead of its number, so
 * links keep working when slides are added, removed or hidden — which they will be,
 * every time the deck is given to a different audience.
 *
 *   ---
 *   routeAlias: pricing
 *   ---
 *
 *   const { find, goTo } = useSlideLink()
 *   if (find('pricing')) goTo('pricing')
 *
 * `find` returning undefined is the useful half: it lets a menu render a card as
 * plain text when its detail slide is hidden for this run, rather than offering a
 * link that goes nowhere.
 *
 * For a set of detail slides, give them a prefixed alias (`topic-<id>`) and a small
 * helper beside this one, so the menu and the slides agree on the name.
 */
export function useSlideLink() {
  const { slides, go } = useNav()
  const find = (alias: string) => slides.value.find(r => r.meta?.slide?.frontmatter?.routeAlias === alias)
  const goTo = (alias: string) => {
    const r = find(alias)
    if (r) go(r.no)
  }
  return { find, goTo }
}

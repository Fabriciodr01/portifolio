import { isLocaleSwitch } from '~/router.options'
import { SECTION_IDS } from '~/utils/sections'

/**
 * Keeps the reader on the same section across a language switch. Raw scrollY is not enough because
 * Portuguese copy wraps longer, so we anchor to the section under the header and restore its offset.
 */
export default defineNuxtPlugin((nuxtApp) => {
  let anchor: { id: string; top: number } | null = null

  useRouter().beforeEach((to, from) => {
    if (!isLocaleSwitch(to, from)) return
    anchor = null
    for (const id of SECTION_IDS) {
      const top = document.getElementById(id)?.getBoundingClientRect().top
      if (top !== undefined && top <= 120) anchor = { id, top }
    }
  })

  nuxtApp.hook('page:finish', () => {
    const target = anchor
    if (!target) return
    anchor = null
    const restore = () => {
      const el = document.getElementById(target.id)
      if (el)
        window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - target.top,
          behavior: 'instant',
        })
    }
    // Late content (async cards, fonts) can still shift layout: re-anchor on resize for a moment,
    // and give control back immediately if the user scrolls.
    restore()
    const ro = new ResizeObserver(restore)
    ro.observe(document.body)
    const stop = () => {
      ro.disconnect()
      for (const ev of ['wheel', 'touchstart', 'keydown'] as const) window.removeEventListener(ev, stop)
    }
    for (const ev of ['wheel', 'touchstart', 'keydown'] as const)
      window.addEventListener(ev, stop, { once: true, passive: true })
    setTimeout(stop, 800)
  })
})

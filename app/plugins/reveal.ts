/**
 * v-reveal / v-reveal="i": fades/translates an element in when it scrolls into view; `i` staggers it (×70ms).
 * Server HTML is always fully visible; only elements that start below the fold get hidden on mount,
 * so slow hydration never hides content. Anything above the viewport bottom counts as seen, so jumping
 * past a section (anchor links, Home/End) never leaves it hidden. Reduced motion is handled in CSS.
 *
 * v-spotlight: sets --mx/--my on pointer move so `.card::before` can follow the cursor.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const pending = new Set<HTMLElement>()
  let scheduled = false

  function check() {
    scheduled = false
    const limit = window.innerHeight * 0.9
    for (const el of pending) {
      if (el.getBoundingClientRect().top < limit) {
        el.classList.add('is-visible')
        pending.delete(el)
      }
    }
    if (!pending.size) window.removeEventListener('scroll', schedule)
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true
      requestAnimationFrame(check)
    }
  }

  nuxtApp.vueApp.directive<HTMLElement, number | undefined>('reveal', {
    getSSRProps: () => ({}),
    mounted(el, binding) {
      if (el.getBoundingClientRect().top < window.innerHeight) return
      if (typeof binding.value === 'number') el.style.setProperty('--d', String(binding.value))
      el.classList.add('reveal')
      if (!pending.size) window.addEventListener('scroll', schedule, { passive: true })
      pending.add(el)
    },
    beforeUnmount(el) {
      pending.delete(el)
    },
  })

  const onMove = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  nuxtApp.vueApp.directive<HTMLElement>('spotlight', {
    getSSRProps: () => ({}),
    mounted(el) {
      if (window.matchMedia('(hover: hover)').matches) el.addEventListener('pointermove', onMove)
    },
    beforeUnmount(el) {
      el.removeEventListener('pointermove', onMove)
    },
  })
})

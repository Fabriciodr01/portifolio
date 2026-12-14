/**
 * v-reveal: fades/translates an element in when it scrolls into view.
 * Server HTML is always fully visible; only elements that start below the fold get hidden on mount,
 * so slow hydration never hides content. Anything above the viewport bottom counts as seen, so jumping
 * past a section (anchor links, Home/End) never leaves it hidden. Reduced motion is handled in CSS.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const pending = new Set<HTMLElement>()
  let scheduled = false

  function check() {
    scheduled = false
    const limit = window.innerHeight * 0.92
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

  nuxtApp.vueApp.directive<HTMLElement>('reveal', {
    getSSRProps: () => ({}),
    mounted(el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return
      el.classList.add('reveal')
      if (!pending.size) window.addEventListener('scroll', schedule, { passive: true })
      pending.add(el)
    },
    beforeUnmount(el) {
      pending.delete(el)
    },
  })
})

/** Tracks which section is currently under the header, for the nav's active state. */
export function useSectionObserver(ids: readonly string[]) {
  const active = ref<string>(ids[0] ?? '')

  onMounted(() => {
    const landing = () =>
      Math.round(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 80)
    const visible = new Map<string, number>()
    function pick() {
      // At the very bottom, the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        active.value = ids[ids.length - 1] ?? active.value
        return
      }
      const first = ids.find((id) => (visible.get(id) ?? 0) > 0)
      if (first) active.value = first
    }
    // Reaching the bottom crosses no threshold when the last section is short, so check on scroll too.
    window.addEventListener('scroll', pick, { passive: true })
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0)
        pick()
      },
      // Start the band 1px below where a section lands after a nav click (scroll-padding-top =
      // header + --section-gap), so the previous section's bottom padding never counts as visible.
      { rootMargin: `-${landing() + 1}px 0px -55% 0px`, threshold: [0, 0.01, 0.5, 1] },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    onBeforeUnmount(() => {
      observer.disconnect()
      window.removeEventListener('scroll', pick)
    })
  })

  return active
}

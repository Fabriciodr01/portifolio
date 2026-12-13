/** Tracks which section is currently under the header, for the nav's active state. */
export function useSectionObserver(ids: readonly string[]) {
  const active = ref<string>(ids[0] ?? '')

  onMounted(() => {
    const visible = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0)
        // At the very bottom, the last section wins even if it is short.
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
          active.value = ids[ids.length - 1] ?? active.value
          return
        }
        const first = ids.find((id) => (visible.get(id) ?? 0) > 0)
        if (first) active.value = first
      },
      { rootMargin: '-80px 0px -55% 0px', threshold: [0, 0.01, 0.5, 1] },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    onBeforeUnmount(() => observer.disconnect())
  })

  return active
}

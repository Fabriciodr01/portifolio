<script setup lang="ts">
// Starts from the browser's light/dark setting (preference "system"); a click picks the other one.
const colorMode = useColorMode()
const { t } = useI18n()

const current = computed<'light' | 'dark'>(() => (colorMode.value === 'dark' ? 'dark' : 'light'))

function apply(mode: 'light' | 'dark') {
  colorMode.preference = mode
  // Set the class now (color-mode would on its next tick) so the view transition snapshots the new theme.
  const html = document.documentElement
  html.classList.toggle('dark', mode === 'dark')
  html.classList.toggle('light', mode === 'light')
}

/** The new theme grows as a circle from the button (View Transitions API); instant where unsupported. */
function toggle(e: MouseEvent) {
  const next = current.value === 'dark' ? 'light' : 'dark'
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduce) return apply(next)

  // Keyboard clicks have no pointer position: start from the button's centre.
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const x = e.clientX || box.left + box.width / 2
  const y = e.clientY || box.top + box.height / 2
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  const transition = document.startViewTransition(() => apply(next))
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: 650,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    // A quick second click skips the running transition; the theme still switches, so nothing to report.
    .catch(() => {})
}
</script>

<template>
  <ClientOnly>
    <button
      type="button"
      class="press inline-flex h-10 w-10 items-center justify-center rounded-full bg-chip text-text lg:h-9 lg:w-9"
      :aria-label="`${t('theme.label')}: ${t(`theme.${current}`)}`"
      :title="`${t('theme.label')}: ${t(`theme.${current}`)}`"
      @click="toggle"
    >
      <Icon :name="current === 'dark' ? 'lucide:moon' : 'lucide:sun'" class="size-4" aria-hidden="true" />
    </button>
    <template #fallback>
      <span class="inline-block h-10 w-10 rounded-full bg-chip lg:h-9 lg:w-9" aria-hidden="true" />
    </template>
  </ClientOnly>
</template>

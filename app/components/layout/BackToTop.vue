<script setup lang="ts">
// Subtle up-arrow at the bottom right, desktop only, once the reader reaches the end of the page.
const { t } = useI18n()
const shown = ref(false)

onMounted(() => {
  const onScroll = () => {
    const doc = document.documentElement
    shown.value = window.scrollY > 0 && window.scrollY + window.innerHeight >= doc.scrollHeight - 240
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  })
})

function toTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  document.getElementById('main')?.focus({ preventScroll: true })
}
</script>

<template>
  <Transition name="to-top">
    <button
      v-show="shown"
      type="button"
      class="press fixed right-6 bottom-6 z-30 hidden size-10 items-center justify-center rounded-full border border-border bg-surface/80 text-muted backdrop-blur-md hover:border-soft hover:text-text lg:inline-flex"
      :aria-label="t('footer.backToTop')"
      :title="t('footer.backToTop')"
      @click="toTop"
    >
      <Icon name="lucide:arrow-up" class="size-4" aria-hidden="true" />
    </button>
  </Transition>
</template>

<style scoped>
.to-top-enter-active,
.to-top-leave-active {
  transition:
    opacity 250ms,
    translate 300ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
.to-top-enter-from,
.to-top-leave-to {
  opacity: 0;
  translate: 0 8px;
}
</style>

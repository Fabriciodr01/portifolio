<script setup lang="ts">
import type { ProfileCollectionItem } from '@nuxt/content'

defineProps<{ profile: ProfileCollectionItem }>()
const { t } = useI18n()

// The ring leans a little toward the pointer while it is over the banner.
const lean = ref({ x: 0, y: 0 })
function onMove(e: MouseEvent) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const dx = (e.clientX - box.left) / box.width - 0.5
  const dy = (e.clientY - box.top) / box.height - 0.5
  lean.value = { x: Math.round(dx * 36), y: Math.round(dy * 28) }
}
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="container-page pb-10">
    <div
      v-reveal
      class="relative flex flex-col gap-8 overflow-hidden rounded-[32px] bg-inv px-6 pt-20 pb-12 text-inv-text sm:px-14 sm:py-[72px] md:flex-row md:items-end md:justify-between"
      @mousemove="onMove"
      @mouseleave="lean = { x: 0, y: 0 }"
    >
      <div
        class="contact-ring absolute -top-[72px] -right-[72px] size-40 sm:-top-20 sm:-right-[60px] sm:size-80"
        :style="{ translate: `${lean.x}px ${lean.y}px` }"
        aria-hidden="true"
      >
        <svg viewBox="0 0 100 100" class="size-full rotate-60">
          <circle class="ring-path" cx="50" cy="50" r="43.75" />
        </svg>
      </div>
      <div class="relative max-w-[560px]">
        <h2
          id="contact-title"
          class="text-[2.5rem] leading-[1.04] font-semibold tracking-[-0.045em] text-balance sm:text-[60px]"
        >
          {{ t('sections.contact') }}
        </h2>
        <p class="mt-5 text-lg leading-relaxed text-inv-muted sm:text-[19px]">{{ t('contact.lead') }}</p>
      </div>
      <div class="relative">
        <UiButton :href="`mailto:${profile.contact.email}`" variant="accent" class="w-full sm:w-auto">
          {{ t('contact.email') }}
          <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
        </UiButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Drawn in as a stroke when the banner scrolls into view (v-reveal adds .is-visible). */
.ring-path {
  fill: none;
  stroke: var(--accent);
  stroke-width: 12.5;
  stroke-linecap: round;
  stroke-dasharray: 275;
  stroke-dashoffset: 0;
}
/* Only the reveal is animated; hiding on mount is instant. */
.is-visible .ring-path {
  transition: stroke-dashoffset 1.6s cubic-bezier(0.65, 0, 0.35, 1) 250ms;
}
.reveal:not(.is-visible) .ring-path {
  stroke-dashoffset: 275; /* circumference: 2π × 43.75 */
}
.contact-ring {
  transition: translate 900ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  .reveal:not(.is-visible) .ring-path {
    stroke-dashoffset: 0;
  }
}
</style>

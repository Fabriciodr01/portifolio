<script setup lang="ts">
import type { ProfileCollectionItem } from '@nuxt/content'

defineProps<{ profile: ProfileCollectionItem }>()
const { t } = useI18n()
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="container-page pb-10">
    <div
      v-reveal
      class="relative flex flex-col gap-8 overflow-hidden rounded-[32px] bg-inv px-6 pt-20 pb-12 text-inv-text sm:px-14 sm:py-[72px] md:flex-row md:items-end md:justify-between"
    >
      <div
        class="contact-ring absolute -top-[72px] -right-[72px] size-40 rounded-full border-[22px] border-accent sm:-top-20 sm:-right-[60px] sm:size-80 sm:border-[36px]"
        aria-hidden="true"
      />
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
.contact-ring {
  animation: drift 16s ease-in-out infinite;
}
</style>

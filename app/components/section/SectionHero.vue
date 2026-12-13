<script setup lang="ts">
import type { ProfileCollectionItem } from '@nuxt/content'

defineProps<{ profile: ProfileCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()
</script>

<template>
  <section id="hero" aria-labelledby="hero-title" class="relative -mt-[var(--header-h)] overflow-hidden">
    <div class="grid-bg absolute inset-0" aria-hidden="true" />
    <div class="glow -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 opacity-90" aria-hidden="true" />

    <div
      class="container-page relative flex min-h-[88svh] flex-col justify-center pt-[calc(var(--header-h)+64px)] pb-24"
    >
      <p
        v-if="profile.openToRemote"
        class="animate-rise inline-flex w-fit items-center gap-2.5 rounded-full border border-border bg-surface/70 px-3.5 py-1.5 text-xs text-muted shadow-soft backdrop-blur"
      >
        <span class="pulse-dot size-2 rounded-full bg-success" aria-hidden="true" />
        {{ t('contact.remote') }} · {{ profile.location }}
      </p>

      <h1
        id="hero-title"
        class="animate-rise text-gradient mt-7 max-w-5xl pb-2 text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.98] font-semibold"
        style="--d: 1"
      >
        {{ profile.name }}
      </h1>

      <p class="animate-rise mt-7 max-w-2xl text-lg text-pretty text-muted md:text-xl" style="--d: 2">
        {{ l.t(profile.summary) }}
      </p>

      <div class="animate-rise mt-10 flex flex-wrap items-center gap-3" style="--d: 3">
        <UiButton href="#contact" variant="primary">
          {{ t('hero.ctaContact') }}
          <Icon
            name="lucide:arrow-right"
            class="size-4 transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-0.5"
            aria-hidden="true"
          />
        </UiButton>
        <UiButton href="#experience" variant="secondary">{{ t('hero.ctaWork') }}</UiButton>
      </div>
    </div>

    <a
      href="#experience"
      class="animate-rise absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-muted transition-colors hover:text-text md:flex"
      style="--d: 6"
      :aria-label="t('hero.ctaWork')"
    >
      <span class="flex h-9 w-5.5 justify-center rounded-full border border-border-strong pt-1.5">
        <span class="scroll-cue h-2 w-0.5 rounded-full bg-current" />
      </span>
    </a>
  </section>
</template>

<style scoped>
@keyframes cue {
  0% {
    transform: translateY(0);
    opacity: 1;
  }
  80% {
    transform: translateY(10px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 0;
  }
}
.scroll-cue {
  animation: cue 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}
</style>

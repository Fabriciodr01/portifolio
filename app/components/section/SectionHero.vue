<script setup lang="ts">
import type { ProfileCollectionItem } from '@nuxt/content'

defineProps<{ profile: ProfileCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()
</script>

<template>
  <section id="hero" aria-labelledby="hero-title" class="border-b border-border">
    <div class="container-page pt-16 pb-16 md:pt-24 md:pb-20">
      <p class="mono-label" aria-hidden="true">[ 01 / 07 ] · {{ t('hero.eyebrow') }}</p>

      <h1 id="hero-title" class="mt-6 max-w-4xl">
        <span class="block text-lg font-medium text-muted md:text-xl">{{ profile.name }}</span>
        <span class="mt-2 block text-5xl font-semibold tracking-tight text-text md:text-7xl">
          {{ l.t(profile.headline) }}.
        </span>
      </h1>
      <p class="mt-4 font-mono text-base text-text md:text-lg">{{ profile.roleLine }}</p>
      <p class="mt-6 max-w-2xl text-lg text-muted">{{ l.t(profile.summary) }}</p>

      <div class="mt-8 flex flex-wrap items-center gap-3">
        <UiButton href="#contact" variant="primary">
          {{ t('hero.ctaContact') }}
          <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
        </UiButton>
        <UiButton href="#experience" variant="secondary">{{ t('hero.ctaWork') }}</UiButton>
        <span
          v-if="profile.openToRemote"
          class="ml-1 inline-flex items-center gap-2 font-mono text-xs text-muted"
        >
          <span class="size-2 rounded-full bg-accent" aria-hidden="true" />
          {{ t('contact.remote') }} · {{ profile.location }}
        </span>
      </div>

      <h2 class="sr-only">{{ t('hero.kpiLabel') }}</h2>
      <dl
        class="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border lg:grid-cols-4"
      >
        <UiKpiTile v-for="kpi in profile.kpis" :key="kpi.value" :value="kpi.value" :label="l.t(kpi.label)" />
      </dl>
    </div>
  </section>
</template>

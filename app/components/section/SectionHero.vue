<script setup lang="ts">
import type { ProfileCollectionItem } from '@nuxt/content'

defineProps<{ profile: ProfileCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()
const delay = (i: number) => ({ animationDelay: `${i * 0.1}s` })
</script>

<template>
  <section id="hero" aria-labelledby="hero-title" class="container-page">
    <div
      class="mx-auto flex max-w-[800px] flex-col items-center pt-14 pb-20 text-center sm:pt-[88px] sm:pb-28"
    >
      <div class="rise relative size-28 rounded-full bg-accent p-1 sm:size-32" :style="delay(0)">
        <NuxtImg
          v-if="profile.photo"
          :src="asset(profile.photo)"
          :alt="t('a11y.photo', { name: profile.name })"
          width="128"
          height="128"
          fetchpriority="high"
          class="size-full rounded-full border-4 border-bg object-cover"
        />
        <span
          v-if="profile.available"
          role="img"
          :aria-label="t('a11y.available')"
          :title="t('a11y.available')"
          class="pulse-available absolute right-1.5 bottom-1.5 size-[22px] rounded-full border-4 border-bg bg-available"
        />
      </div>

      <h1
        id="hero-title"
        class="rise mt-7 text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-[72px]"
        :style="delay(1)"
      >
        {{ profile.name }}
      </h1>
      <p class="rise mt-4 text-lg font-medium text-accent-text sm:text-xl" :style="delay(2)">
        {{ l.t(profile.headline) }} · {{ l.t(profile.location) }}
      </p>
      <p
        class="rise mt-6 max-w-[640px] text-lg leading-relaxed text-pretty text-muted sm:text-[22px] sm:leading-[1.6]"
        :style="delay(3)"
      >
        {{ l.t(profile.intro) }}
      </p>

      <div
        class="rise mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"
        :style="delay(4)"
      >
        <UiButton href="#projects" variant="primary">
          {{ t('hero.ctaProjects') }}
          <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
        </UiButton>
        <UiButton href="#contact">{{ t('hero.ctaContact') }}</UiButton>
      </div>

      <ul class="rise mt-8 flex justify-center gap-2.5" :style="delay(5)">
        <li>
          <a
            :href="profile.contact.linkedin"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            class="press flex size-11 items-center justify-center rounded-full border border-border bg-surface hover:border-soft"
          >
            <Icon name="lucide:linkedin" class="size-[18px]" aria-hidden="true" />
          </a>
        </li>
        <li>
          <a
            :href="profile.contact.github"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            class="press flex size-11 items-center justify-center rounded-full border border-border bg-surface hover:border-soft"
          >
            <Icon name="lucide:github" class="size-[18px]" aria-hidden="true" />
          </a>
        </li>
        <li>
          <a
            :href="`mailto:${profile.contact.email}`"
            aria-label="Email"
            class="press flex size-11 items-center justify-center rounded-full border border-border bg-surface hover:border-soft"
          >
            <Icon name="lucide:mail" class="size-[18px]" aria-hidden="true" />
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

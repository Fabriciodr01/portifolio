<script setup lang="ts">
import { SECTION_IDS } from '~/utils/sections'

const { t } = useI18n()
const { date } = useLocalized()
const { data: profile } = await useProfile()
const buildDate = useRuntimeConfig().public.buildDate as string
const year = new Date(buildDate).getUTCFullYear()
</script>

<template>
  <footer class="bg-footer text-footer-text">
    <div class="container-page grid gap-10 py-14 md:grid-cols-12">
      <div class="md:col-span-6">
        <p class="text-lg font-semibold tracking-tight">{{ profile?.name }}</p>
        <p class="mt-2 text-sm text-footer-muted">{{ profile?.roleLine }}</p>
        <p class="mt-1 text-sm text-footer-muted">{{ profile?.location }}</p>
      </div>
      <nav :aria-label="t('a11y.footerNav')" class="md:col-span-3">
        <h2 class="font-mono text-xs tracking-wide text-footer-muted uppercase">
          {{ t('footer.sections') }}
        </h2>
        <ul class="mt-4 space-y-2 text-sm">
          <li v-for="id in SECTION_IDS.filter((s) => s !== 'hero')" :key="id">
            <a :href="`#${id}`" class="hover:underline">{{ t(`nav.${id}`) }}</a>
          </li>
        </ul>
      </nav>
      <div class="md:col-span-3">
        <h2 class="font-mono text-xs tracking-wide text-footer-muted uppercase">
          {{ t('footer.elsewhere') }}
        </h2>
        <ul v-if="profile" class="mt-4 space-y-2 text-sm">
          <li>
            <a :href="`mailto:${profile.contact.email}`" class="hover:underline">{{ t('contact.email') }}</a>
          </li>
          <li>
            <a
              :href="profile.contact.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:underline"
              >LinkedIn</a
            >
          </li>
          <li>
            <a
              :href="profile.contact.github"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:underline"
              >GitHub</a
            >
          </li>
        </ul>
      </div>
    </div>
    <div class="border-t border-white/10">
      <div
        class="container-page flex flex-col gap-3 py-6 font-mono text-xs text-footer-muted sm:flex-row sm:items-center sm:justify-between"
      >
        <p>© {{ year }} {{ profile?.name }}. {{ t('footer.builtWith') }}</p>
        <p>
          <time :datetime="buildDate">{{ t('footer.updated', { date: date(buildDate) }) }}</time>
          <span aria-hidden="true"> · </span>
          <a href="#hero" class="hover:underline">{{ t('footer.backToTop') }} ↑</a>
        </p>
      </div>
    </div>
  </footer>
</template>

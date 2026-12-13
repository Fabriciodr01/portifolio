<script setup lang="ts">
const { t } = useI18n()
const l = useLocalized()
const { data: profile } = await useProfile()
const buildDate = useRuntimeConfig().public.buildDate as string
const year = new Date(buildDate).getUTCFullYear()
</script>

<template>
  <footer class="border-t border-border bg-footer text-footer-text">
    <div
      class="container-page flex flex-col gap-4 py-8 text-sm text-footer-muted sm:flex-row sm:items-center sm:justify-between"
    >
      <p>
        © {{ year }} {{ profile?.name }}
        <span aria-hidden="true"> · </span>
        <time :datetime="buildDate" class="font-mono text-xs">{{
          t('footer.updated', { date: l.date(buildDate) })
        }}</time>
      </p>
      <nav :aria-label="t('a11y.footerNav')">
        <ul v-if="profile" class="flex items-center gap-1">
          <li>
            <a
              :href="profile.contact.github"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex size-9 items-center justify-center rounded-full transition-colors hover:bg-surface-2 hover:text-footer-text"
            >
              <Icon name="lucide:github" class="size-4" aria-hidden="true" /><span class="sr-only"
                >GitHub</span
              >
            </a>
          </li>
          <li>
            <a
              :href="profile.contact.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex size-9 items-center justify-center rounded-full transition-colors hover:bg-surface-2 hover:text-footer-text"
            >
              <Icon name="lucide:linkedin" class="size-4" aria-hidden="true" /><span class="sr-only"
                >LinkedIn</span
              >
            </a>
          </li>
          <li>
            <a
              href="#hero"
              class="ml-2 inline-flex items-center gap-1.5 rounded-full px-3 py-2 transition-colors hover:bg-surface-2 hover:text-footer-text"
            >
              {{ t('footer.backToTop') }}
              <Icon name="lucide:arrow-up" class="size-3.5" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
</template>

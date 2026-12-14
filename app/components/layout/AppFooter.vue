<script setup lang="ts">
const { t } = useI18n()
const { data: profile } = await useProfile()
const buildDate = useRuntimeConfig().public.buildDate as string
const year = new Date(buildDate).getUTCFullYear()
</script>

<template>
  <footer class="container-page">
    <div
      class="flex flex-col gap-4 border-t border-border pt-6 pb-10 text-[15px] text-muted sm:flex-row sm:items-center sm:justify-between"
    >
      <p>© {{ year }} {{ profile?.name }} · {{ t('footer.builtWith') }}</p>
      <nav :aria-label="t('a11y.footerNav')">
        <ul v-if="profile" class="flex flex-wrap gap-x-5 gap-y-2">
          <li>
            <a :href="profile.contact.linkedin" target="_blank" rel="noopener noreferrer" class="link"
              >LinkedIn</a
            >
          </li>
          <li>
            <a :href="profile.contact.github" target="_blank" rel="noopener noreferrer" class="link"
              >GitHub</a
            >
          </li>
          <li>
            <a href="#hero" class="link">{{ t('footer.backToTop') }} ↑</a>
          </li>
        </ul>
      </nav>
    </div>
  </footer>
</template>

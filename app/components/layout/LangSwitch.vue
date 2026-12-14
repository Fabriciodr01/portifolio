<script setup lang="ts">
const { locale, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const other = computed(() => (locale.value === 'en-US' ? 'pt-br' : 'en-US'))
const otherLang = computed(() => (other.value === 'en-US' ? 'en-US' : 'pt-BR'))
const isEn = computed(() => locale.value === 'en-US')
function remember() {
  document.cookie = `i18n_locale=${other.value}; path=/; max-age=31536000; SameSite=Lax`
}
</script>

<template>
  <NuxtLink
    :to="switchLocalePath(other)"
    :hreflang="otherLang"
    :lang="otherLang"
    :title="t('lang.switchTo')"
    class="press h-10 items-center gap-1 rounded-full bg-chip px-3.5 text-sm font-medium"
    @click="remember"
  >
    <span :class="isEn ? 'text-text' : 'text-soft'">EN</span>
    <span class="text-soft" aria-hidden="true">·</span>
    <span :class="isEn ? 'text-soft' : 'text-text'">PT</span>
    <span class="sr-only">— {{ t('lang.switchTo') }}</span>
  </NuxtLink>
</template>

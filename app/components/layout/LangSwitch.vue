<script setup lang="ts">
const { locale, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const other = computed(() => (locale.value === 'en-US' ? 'pt-br' : 'en-US'))
const otherLang = computed(() => (other.value === 'en-US' ? 'en-US' : 'pt-BR'))
function remember() {
  document.cookie = `i18n_locale=${other.value}; path=/; max-age=31536000; SameSite=Lax`
}
const short = computed(() => (other.value === 'en-US' ? 'EN' : 'PT'))
</script>

<template>
  <NuxtLink
    :to="switchLocalePath(other)"
    :hreflang="otherLang"
    :lang="otherLang"
    :title="t('lang.switchTo')"
    @click="remember"
    class="inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-text"
  >
    <Icon name="lucide:languages" class="size-4" aria-hidden="true" />
    <span>{{ short }}</span>
    <span class="sr-only">— {{ t('lang.switchTo') }}</span>
  </NuxtLink>
</template>

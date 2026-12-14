<script setup lang="ts">
const { t, locale } = useI18n()
const head = useLocaleHead({ seo: true })
const base = useRuntimeConfig().app.baseURL

// Root only: honour a saved choice (cookie set by LangSwitch), else the browser language. Runs before Vue boots.
const detectLocale = `(function(){try{var b=${JSON.stringify(base)},p=location.pathname;if(p!==b&&p+'/'!==b)return;var m=document.cookie.match(/(?:^|; )i18n_locale=([^;]+)/),w=m?m[1]:(/^pt\\b/i.test(navigator.language||'')?'pt-br':'en-US');if(w==='pt-br')location.replace(b+'pt-br'+location.search+location.hash)}catch(e){}})()`

useHead({
  htmlAttrs: { lang: () => head.value.htmlAttrs?.lang ?? locale.value },
  link: () => head.value.link ?? [],
  meta: () => head.value.meta ?? [],
  script: [{ innerHTML: detectLocale, tagPosition: 'head' }],
})
useSeoMeta({
  title: () => t('meta.title'),
  description: () => t('meta.description'),
  ogTitle: () => t('meta.title'),
  ogDescription: () => t('meta.description'),
  ogType: 'website',
  twitterCard: 'summary',
})
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#main"
      class="sr-only z-50 rounded-full bg-accent px-4 py-2 font-medium text-accent-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {{ t('a11y.skip') }}
    </a>
    <LayoutAppHeader />
    <main id="main" class="flex-1" tabindex="-1">
      <NuxtPage />
    </main>
    <LayoutAppFooter />
    <LayoutBackToTop />
  </div>
</template>

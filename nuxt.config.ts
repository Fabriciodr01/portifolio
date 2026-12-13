import tailwindcss from '@tailwindcss/vite'

const siteOrigin = process.env.NUXT_PUBLIC_SITE_ORIGIN || 'https://fabriciodr01.github.io'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  ssr: true,

  modules: [
    '@nuxt/content',
    '@nuxtjs/i18n',
    '@nuxtjs/color-mode',
    '@nuxt/image',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/sitemap',
    '@nuxt/eslint',
  ],

  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: 'favicon.svg' }],
      meta: [{ name: 'theme-color', content: '#0B0D10' }],
    },
  },

  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },

  typescript: { strict: true },
  sourcemap: { client: process.env.ANALYZE ? 'hidden' : false },

  // Inline the (small) global stylesheet: removes the only render-blocking request.
  features: { inlineStyles: true },

  site: { url: siteOrigin, name: 'Fabricio Dias da Rosa' },

  content: {
    experimental: { sqliteConnector: 'native' },
  },

  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
    storageKey: 'color-mode',
  },

  i18n: {
    baseUrl: siteOrigin,
    defaultLocale: 'en-US',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'en-US', language: 'en-US', name: 'English', file: 'en-US.json' },
      { code: 'pt-br', language: 'pt-BR', name: 'Português', file: 'pt-BR.json' },
    ],
    // Detection runs in an inline script before hydration (app.vue): a static site cannot redirect
    // server-side, and letting i18n switch after hydration causes a mismatch.
    detectBrowserLanguage: false,
  },

  fonts: {
    defaults: { subsets: ['latin'] }, // covers Portuguese accents
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'IBM Plex Mono', provider: 'google', weights: [400, 500] },
    ],
  },

  icon: {
    serverBundle: { collections: ['lucide'] },
    clientBundle: { scan: true },
  },

  image: { provider: 'ipx' },

  runtimeConfig: {
    githubToken: process.env.GITHUB_TOKEN || '',
    public: { buildDate: new Date().toISOString() },
  },

  nitro: {
    prerender: { concurrency: 1, crawlLinks: true, routes: ['/', '/pt-br'], failOnError: true },
  },
})

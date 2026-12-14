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
      meta: [
        { name: 'theme-color', content: '#F0EEEA', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0C0B0A', media: '(prefers-color-scheme: dark)' },
      ],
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

  // Self-hosted from npm (@fontsource-variable/*): no third-party font request at build or run time.
  fonts: {
    defaults: { subsets: ['latin', 'latin-ext'] }, // latin-ext covers Portuguese accents
    providers: {
      google: false,
      googleicons: false,
      bunny: false,
      fontshare: false,
      fontsource: false,
      adobe: false,
    },
    families: [
      { name: 'Instrument Sans Variable', provider: 'npm', weights: ['400 700'] },
      { name: 'Geist Mono Variable', provider: 'npm', weights: ['400 600'] },
    ],
  },

  icon: {
    serverBundle: { collections: ['lucide'] },
    clientBundle: { scan: true },
  },

  // Images in public/images are pre-optimised WebP at display size, so they're served as-is.
  image: { provider: 'none' },

  runtimeConfig: {
    public: { buildDate: new Date().toISOString() },
  },

  nitro: {
    prerender: { concurrency: 1, crawlLinks: true, routes: ['/', '/pt-br'], failOnError: true },
  },
})

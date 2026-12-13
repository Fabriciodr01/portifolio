export function useProfile() {
  return useAsyncData('profile', () => queryCollection('profile').first())
}

/** Prefixes a public path with the app base URL (GitHub Pages lives under /portifolio/). */
export function usePublicPath() {
  const base = useRuntimeConfig().app.baseURL.replace(/\/$/, '')
  return (p: string) => `${base}${p.startsWith('/') ? p : `/${p}`}`
}

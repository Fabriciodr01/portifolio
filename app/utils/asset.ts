/** Public file URL with the app base (e.g. /portifolio/) — the `none` image provider doesn't add it. */
export function asset(path: string) {
  const base = useRuntimeConfig().app.baseURL.replace(/\/+$/, '')
  return `${base}/${path.replace(/^\/+/, '')}`
}

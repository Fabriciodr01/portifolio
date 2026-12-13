import type { RouterConfig } from '@nuxt/schema'

export const isLocaleSwitch = (
  to: { name?: unknown; path: string },
  from: { name?: unknown; path: string },
) => {
  const base = (name: unknown) => String(name ?? '').split('___')[0]
  return !!from.name && to.path !== from.path && base(to.name) === base(from.name)
}

export default {
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    // Language switch: plugins/lang-scroll.client.ts restores the position once the new locale has rendered.
    if (isLocaleSwitch(to, from)) return false
    return { top: 0 }
  },
} satisfies RouterConfig

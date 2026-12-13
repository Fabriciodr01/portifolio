import type { L10n, L10nList, Locale } from '~/types/content'

const FALLBACK: Locale = 'en-US'

/** Picks the active locale from a localized content value, falling back to en-US. */
export function useLocalized() {
  const { localeProperties } = useI18n()
  // Route codes are lowercase (en-US, pt-br); content is keyed by the BCP 47 language tag.
  const current = computed(() => (localeProperties.value.language ?? FALLBACK) as Locale)

  function t(value: L10n | string | undefined | null): string {
    if (value == null) return ''
    if (typeof value === 'string') return value
    return value[current.value] ?? value[FALLBACK] ?? ''
  }

  function tl(value: L10nList | string[] | undefined | null): string[] {
    if (value == null) return []
    if (Array.isArray(value)) return value
    return value[current.value] ?? value[FALLBACK] ?? []
  }

  /** "2024-11" → "Nov 2024" / "nov. de 2024" */
  function month(ym: string | undefined): string {
    if (!ym) return ''
    const [y, m] = ym.split('-').map(Number) as [number, number]
    return new Intl.DateTimeFormat(current.value, {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, 1)))
  }

  function date(iso: string): string {
    return new Intl.DateTimeFormat(current.value, { dateStyle: 'medium', timeZone: 'UTC' }).format(
      new Date(iso),
    )
  }

  return { t, tl, month, date, locale: current }
}

/** Inclusive month count between two YYYY-MM values (end defaults to start when missing). */
export function monthSpan(start: string, end: string): number {
  const [sy, sm] = start.split('-').map(Number) as [number, number]
  const [ey, em] = end.split('-').map(Number) as [number, number]
  return (ey - sy) * 12 + (em - sm) + 1
}

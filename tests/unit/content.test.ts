import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { schemas } from '../../shared/content-schemas'

const content = join(import.meta.dirname, '..', '..', 'content')
const load = (f: string) => parse(readFileSync(join(content, f), 'utf8'))

describe('content files', () => {
  it.each(['profile', 'services', 'experience', 'projects', 'skills', 'education'] as const)(
    '%s.yml is valid',
    (n) => {
      const r = schemas[n].safeParse(load(`${n}.yml`))
      expect(r.success, r.success ? '' : JSON.stringify(r.error.issues, null, 2)).toBe(true)
    },
  )

  it('every certificate file is valid and follows the naming rule', () => {
    const files = readdirSync(join(content, 'certificates')).filter(
      (f) => f.endsWith('.yml') && !f.startsWith('_'),
    )
    for (const f of files) {
      expect(f).toMatch(/^\d{4}-\d{2}-[a-z0-9-]+\.yml$/)
      const data = load(`certificates/${f}`)
      expect(schemas.certificate.safeParse(data).success, f).toBe(true)
      expect(f.startsWith(data.issued), `${f} prefix must match issued`).toBe(true)
    }
  })

  it('the template itself is a valid certificate', () => {
    expect(schemas.certificate.safeParse(load('certificates/_template.yml')).success).toBe(true)
  })
})

describe('certificate schema', () => {
  const base = { name: 'X', issuer: 'Y', issued: '2026-01' }
  it('applies defaults', () => {
    expect(schemas.certificate.parse(base)).toMatchObject({ skills: [], featured: false })
  })
  it.each([
    ['bad date', { ...base, issued: '2026-1' }],
    ['bad url', { ...base, url: 'not a url' }],
    ['missing name', { issuer: 'Y', issued: '2026-01' }],
    ['skills not a list', { ...base, skills: 'C#' }],
  ])('rejects %s', (_, data) => {
    expect(schemas.certificate.safeParse(data).success).toBe(false)
  })
})

describe('projects schema', () => {
  it('allows at most 3 slots', () => {
    const items = Array.from({ length: 4 }, (_, i) => ({ slug: `s${i}`, status: 'planned' }))
    expect(schemas.projects.safeParse({ items }).success).toBe(false)
  })
  it('requires full data for live projects', () => {
    expect(schemas.projects.safeParse({ items: [{ slug: 'a', status: 'live' }] }).success).toBe(false)
  })
})

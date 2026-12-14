import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { schemas } from '../../shared/content-schemas'

const content = join(import.meta.dirname, '..', '..', 'content')
const load = (f: string) => parse(readFileSync(join(content, f), 'utf8'))

describe('content files', () => {
  it.each(['profile', 'experience', 'projects', 'education', 'skills'] as const)('%s.yml is valid', (n) => {
    const r = schemas[n].safeParse(load(`${n}.yml`))
    expect(r.success, r.success ? '' : JSON.stringify(r.error.issues, null, 2)).toBe(true)
  })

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
  const l = { 'en-US': 'x', 'pt-BR': 'x' }
  const project = (slug: string) => ({
    slug,
    title: 'X',
    status: 'live',
    category: l,
    problem: l,
    approach: l,
    stack: ['Vue'],
  })
  it('accepts a complete project and applies defaults', () => {
    expect(schemas.projects.parse({ items: [project('a')] }).items[0]).toMatchObject({
      imageFit: 'cover',
      featured: false,
      private: false,
    })
  })
  it('allows at most 3 slides', () => {
    const items = Array.from({ length: 4 }, (_, i) => project(`s${i}`))
    expect(schemas.projects.safeParse({ items }).success).toBe(false)
  })
  it('requires problem, approach and stack', () => {
    const { problem: _p, ...rest } = project('a')
    expect(schemas.projects.safeParse({ items: [rest] }).success).toBe(false)
    expect(schemas.projects.safeParse({ items: [{ ...project('a'), stack: [] }] }).success).toBe(false)
  })
  it('rejects an unknown status', () => {
    expect(schemas.projects.safeParse({ items: [{ ...project('a'), status: 'planned' }] }).success).toBe(
      false,
    )
  })
})

describe('images referenced by content exist in public/', () => {
  it('every path under /images is a real file', () => {
    const root = join(import.meta.dirname, '..', '..')
    const text = ['profile', 'experience', 'projects']
      .map((f) => readFileSync(join(content, `${f}.yml`), 'utf8'))
      .concat(
        readdirSync(join(content, 'certificates')).map((f) =>
          readFileSync(join(content, 'certificates', f), 'utf8'),
        ),
      )
      .join('\n')
    const paths = [...text.matchAll(/^\s*(?:photo|logo|image):\s*(\/images\/\S+)/gm)].map((m) => m[1]!)
    expect(paths.length).toBeGreaterThan(0)
    for (const p of paths) expect(existsSync(join(root, 'public', p)), p).toBe(true)
  })
})

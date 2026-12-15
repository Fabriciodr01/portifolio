import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { schemas } from '../../shared/content-schemas'
import { buildSkillGraph, edgesOf, skillSources, ungroupedSkills } from '../../shared/skill-graph'

const config = {
  aliases: { 'Vue 3': 'Vue' },
  exclude: ['Production support'],
  groups: [
    { id: 'fe', name: 'Front', skills: ['Vue', 'TypeScript', 'Nuxt'] },
    { id: 'be', name: 'Back', skills: ['SQL', 'C#'] },
  ],
}
const sources = [
  { label: 'A', skills: ['Vue 3', 'TypeScript', 'Production support'] },
  { label: 'B', skills: ['Vue', 'TypeScript', 'Nuxt'] },
  { label: 'C', skills: ['C#', 'SQL'] },
]

describe('skill graph', () => {
  const g = buildSkillGraph(sources, config)

  it('counts one use per source, after aliases and exclusions', () => {
    expect(g.byId.get('Vue')).toMatchObject({ freq: 2, usedIn: ['A', 'B'], group: 'fe' })
    expect(g.byId.get('Nuxt')?.freq).toBe(1)
    expect(g.byId.has('Vue 3')).toBe(false)
    expect(g.byId.has('Production support')).toBe(false)
  })

  it('weights edges by co-occurrence', () => {
    const w = (a: string, b: string) =>
      g.edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))?.w
    expect(w('Vue', 'TypeScript')).toBe(2)
    expect(w('Vue', 'Nuxt')).toBe(1)
    expect(w('Vue', 'SQL')).toBeUndefined()
    expect(edgesOf(g, 'Vue')[0]!.other).toBe('TypeScript')
  })

  it('keeps a spanning forest: nodes minus components', () => {
    // Two components: {Vue, TypeScript, Nuxt} and {C#, SQL}.
    expect(g.edges.filter((e) => e.tree)).toHaveLength(g.nodes.length - 2)
    const vueTs = g.edges.find((e) => [e.a, e.b].sort().join() === 'TypeScript,Vue')
    expect(vueTs?.tree).toBe(true)
  })

  it('reports skills that are in no group or in two', () => {
    const r = ungroupedSkills([...sources, { label: 'D', skills: ['Rust'] }], {
      ...config,
      groups: [...config.groups, { id: 'x', name: 'X', skills: ['SQL'] }],
    })
    expect(r).toEqual({ missing: ['Rust'], duplicated: ['SQL'] })
  })
})

describe('real content', () => {
  const dir = join(import.meta.dirname, '..', '..', 'content')
  const load = (f: string) => parse(readFileSync(join(dir, f), 'utf8'))
  const certificates = readdirSync(join(dir, 'certificates'))
    .filter((f) => f.endsWith('.yml') && !f.startsWith('_'))
    .map((f) => schemas.certificate.parse(load(`certificates/${f}`)))
  const src = skillSources({
    experience: schemas.experience.parse(load('experience.yml')),
    projects: schemas.projects.parse(load('projects.yml')),
    certificates,
  })
  const skills = schemas.skills.parse(load('skills.yml'))

  it('every skill used in the content is in exactly one group', () => {
    expect(ungroupedSkills(src, skills)).toEqual({ missing: [], duplicated: [] })
  })

  it('applies the aliases (Vue 3 and Vue are one skill)', () => {
    const g = buildSkillGraph(src, skills)
    expect(g.byId.has('Vue 3')).toBe(false)
    expect(g.byId.get('Vue')!.freq).toBeGreaterThanOrEqual(3)
  })
})

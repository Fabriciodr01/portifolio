/**
 * The skills section's data, derived from the content (never hand-maintained): every role, project and
 * certificate is one "use" of the skills it lists. Pure functions, shared by the page and the build guard.
 */

type Text = string | { 'en-US': string; 'pt-BR': string }

export interface SkillSource {
  /** Where the skills were used: "Minha Visita (Software Engineer)", a project title, a certificate name. */
  label: Text
  skills: string[]
}

export interface SkillConfig {
  aliases: Record<string, string>
  exclude: string[]
  groups: { id: string; name: Text; skills: string[] }[]
}

export interface SkillNode {
  id: string
  group: string
  /** Number of sources that use it. */
  freq: number
  usedIn: Text[]
}

export interface SkillEdge {
  a: string
  b: string
  /** Number of sources that use both. */
  w: number
  /** Part of the maximum spanning tree (the only lines shown at rest). */
  tree: boolean
}

export interface SkillGraph {
  nodes: SkillNode[]
  edges: SkillEdge[]
  byId: Map<string, SkillNode>
}

interface ContentLike {
  experience: {
    companies: {
      company: string
      roles: { title: { 'en-US': string; 'pt-BR': string }; stack?: string[] }[]
    }[]
  }
  projects: { items: { title: Text; stack: string[] }[] }
  certificates: { name: string; skills?: string[] }[]
}

/** Every role, project and certificate (with skills) as one source. */
export function skillSources({ experience, projects, certificates }: ContentLike): SkillSource[] {
  // A company with one role is named alone; with several, each role is named in brackets.
  const roles = experience.companies.flatMap((c) =>
    c.roles.map((r) => ({
      label:
        c.roles.length === 1
          ? c.company
          : {
              'en-US': `${c.company} (${r.title['en-US']})`,
              'pt-BR': `${c.company} (${r.title['pt-BR']})`,
            },
      skills: r.stack ?? [],
    })),
  )
  const work = projects.items.map((p) => ({ label: p.title, skills: p.stack }))
  const certs = certificates.map((c) => ({ label: c.name, skills: c.skills ?? [] }))
  return [...roles, ...work, ...certs].filter((s) => s.skills.length > 0)
}

/** Skills used in the content that no group lists, and skills listed in more than one group. */
export function ungroupedSkills(sources: SkillSource[], config: SkillConfig) {
  const grouped = new Map<string, number>()
  for (const g of config.groups) for (const s of g.skills) grouped.set(s, (grouped.get(s) ?? 0) + 1)
  const used = new Set(sources.flatMap((s) => normalise(s.skills, config)))
  return {
    missing: [...used].filter((s) => !grouped.has(s)).sort(),
    duplicated: [...grouped].filter(([, n]) => n > 1).map(([s]) => s),
  }
}

function normalise(skills: string[], config: SkillConfig) {
  const out = skills.map((s) => config.aliases[s] ?? s).filter((s) => !config.exclude.includes(s))
  return [...new Set(out)]
}

export function buildSkillGraph(sources: SkillSource[], config: SkillConfig): SkillGraph {
  const groupOf = new Map<string, string>()
  for (const g of config.groups) for (const s of g.skills) groupOf.set(s, g.id)

  const byId = new Map<string, SkillNode>()
  const weights = new Map<string, number>()
  for (const src of sources) {
    const skills = normalise(src.skills, config).filter((s) => groupOf.has(s))
    for (const s of skills) {
      const n = byId.get(s) ?? { id: s, group: groupOf.get(s)!, freq: 0, usedIn: [] }
      n.freq++
      n.usedIn.push(src.label)
      byId.set(s, n)
    }
    for (let i = 0; i < skills.length; i++) {
      for (let j = i + 1; j < skills.length; j++) {
        const key = [skills[i]!, skills[j]!].sort().join('\u0000')
        weights.set(key, (weights.get(key) ?? 0) + 1)
      }
    }
  }

  // Nodes in group order, then as the group lists them: a stable order for the seeded layout.
  const nodes = config.groups.flatMap((g) => g.skills.flatMap((s) => byId.get(s) ?? []))
  const edges: SkillEdge[] = [...weights].map(([key, w]) => {
    const [a, b] = key.split('\u0000') as [string, string]
    return { a, b, w, tree: false }
  })

  // Maximum spanning tree (Kruskal with union-find): the strongest links that keep everything connected.
  const parent = new Map(nodes.map((n) => [n.id, n.id]))
  const find = (x: string): string => {
    const p = parent.get(x)!
    if (p === x) return x
    const root = find(p)
    parent.set(x, root)
    return root
  }
  const score = (e: SkillEdge) => e.w * 10 + byId.get(e.a)!.freq + byId.get(e.b)!.freq
  for (const e of [...edges].sort((x, y) => score(y) - score(x))) {
    const ra = find(e.a)
    const rb = find(e.b)
    if (ra !== rb) {
      parent.set(ra, rb)
      e.tree = true
    }
  }

  return { nodes, edges, byId }
}

/** The edges touching a skill, strongest first. */
export function edgesOf(graph: SkillGraph, id: string) {
  return graph.edges
    .filter((e) => e.a === id || e.b === id)
    .map((e) => ({ edge: e, other: e.a === id ? e.b : e.a }))
    .sort((x, y) => y.edge.w - x.edge.w)
}

/** Font size of a skill pill: more uses, larger text. */
export const skillFontSize = (freq: number, step = 5) => 14 + (freq - 1) * step

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { parse } from 'yaml'
import type { z, ZodType } from 'zod'
import { schemas } from '../shared/content-schemas'
import { skillSources, ungroupedSkills } from '../shared/skill-graph'

/**
 * Validates every YAML file in content/ against the same zod schemas Nuxt Content uses,
 * and stops the build with a readable message if one is invalid — no half-rendered cards.
 */
export default defineNuxtModule({
  meta: { name: 'content-guard' },
  setup(_options, nuxt) {
    const root = nuxt.options.rootDir
    const contentDir = join(root, 'content')

    const files: [string, ZodType][] = [
      ['profile.yml', schemas.profile],
      ['experience.yml', schemas.experience],
      ['projects.yml', schemas.projects],
      ['education.yml', schemas.education],
      ['skills.yml', schemas.skills],
    ]
    const certDir = join(contentDir, 'certificates')
    if (existsSync(certDir)) {
      for (const f of readdirSync(certDir)) {
        if (f.endsWith('.yml') && !f.startsWith('_')) files.push([`certificates/${f}`, schemas.certificate])
      }
    }

    const errors: string[] = []
    const parsed = new Map<string, unknown>()
    for (const [file, schema] of files) {
      const path = join(contentDir, file)
      if (!existsSync(path)) {
        errors.push(`content/${file}: file is missing`)
        continue
      }
      let data: unknown
      try {
        data = parse(readFileSync(path, 'utf8'))
      } catch (e) {
        errors.push(`content/${file}: YAML syntax error — ${(e as Error).message}`)
        continue
      }
      const result = schema.safeParse(data)
      if (result.success) parsed.set(file, result.data)
      else {
        for (const issue of result.error.issues) {
          errors.push(`content/${file}: ${issue.path.join('.') || '(root)'} — ${issue.message}`)
        }
      }
    }
    // Every skill named in the content must sit in exactly one group of skills.yml.
    if (!errors.length) {
      const get = <T>(f: string) => parsed.get(f) as T
      type S = typeof schemas
      const sources = skillSources({
        experience: get<z.infer<S['experience']>>('experience.yml'),
        projects: get<z.infer<S['projects']>>('projects.yml'),
        certificates: files
          .filter(([f]) => f.startsWith('certificates/'))
          .map(([f]) => get<z.infer<S['certificate']>>(f)),
      })
      const { missing, duplicated } = ungroupedSkills(sources, get<z.infer<S['skills']>>('skills.yml'))
      for (const s of missing) {
        errors.push(
          `content/skills.yml: "${s}" is used in the content but is in no group (add it to a group, an alias or exclude)`,
        )
      }
      for (const s of duplicated) errors.push(`content/skills.yml: "${s}" is listed in more than one group`)
    }
    if (errors.length) {
      throw new Error(`Invalid content, build stopped:\n  ${errors.join('\n  ')}`)
    }
  },
})

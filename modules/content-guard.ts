import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { parse } from 'yaml'
import type { ZodType } from 'zod'
import { schemas } from '../shared/content-schemas'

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
      ['services.yml', schemas.services],
      ['experience.yml', schemas.experience],
      ['projects.yml', schemas.projects],
      ['skills.yml', schemas.skills],
      ['education.yml', schemas.education],
    ]
    const certDir = join(contentDir, 'certificates')
    if (existsSync(certDir)) {
      for (const f of readdirSync(certDir)) {
        if (f.endsWith('.yml') && !f.startsWith('_')) files.push([`certificates/${f}`, schemas.certificate])
      }
    }

    const errors: string[] = []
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
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push(`content/${file}: ${issue.path.join('.') || '(root)'} — ${issue.message}`)
        }
      }
    }
    if (errors.length) {
      throw new Error(`Invalid content, build stopped:\n  ${errors.join('\n  ')}`)
    }
  },
})

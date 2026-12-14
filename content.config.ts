import { defineCollection, defineContentConfig } from '@nuxt/content'
import type { z } from 'zod'
import { schemas } from './shared/content-schemas'

const single = (file: string, schema: z.ZodType) => defineCollection({ type: 'data', source: file, schema })

export default defineContentConfig({
  collections: {
    profile: single('profile.yml', schemas.profile),
    experience: single('experience.yml', schemas.experience),
    projects: single('projects.yml', schemas.projects),
    education: single('education.yml', schemas.education),
    skills: single('skills.yml', schemas.skills),
    certificates: defineCollection({
      type: 'data',
      source: { include: 'certificates/*.yml', exclude: ['certificates/_*.yml'] },
      schema: schemas.certificate,
    }),
  },
})

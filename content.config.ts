import { defineCollection, defineContentConfig } from '@nuxt/content'
import type { z } from 'zod'
import { schemas } from './shared/content-schemas'

const single = (file: string, schema: z.ZodType) => defineCollection({ type: 'data', source: file, schema })

export default defineContentConfig({
  collections: {
    profile: single('profile.yml', schemas.profile),
    services: single('services.yml', schemas.services),
    experience: single('experience.yml', schemas.experience),
    projects: single('projects.yml', schemas.projects),
    skills: single('skills.yml', schemas.skills),
    education: single('education.yml', schemas.education),
    certificates: defineCollection({
      type: 'data',
      source: { include: 'certificates/*.yml', exclude: ['certificates/_*.yml'] },
      schema: schemas.certificate,
    }),
  },
})

import { z } from 'zod'

const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, 'must be YYYY-MM')
const l10n = z.object({ 'en-US': z.string().min(1), 'pt-BR': z.string().min(1) })
const l10nList = z.object({ 'en-US': z.array(z.string().min(1)), 'pt-BR': z.array(z.string().min(1)) })

export const schemas = {
  profile: z.object({
    name: z.string(),
    headline: l10n,
    location: z.string(),
    summary: l10n,
    openToRemote: z.boolean().default(true),
    contact: z.object({
      email: z.string().email(),
      linkedin: z.string().url(),
      github: z.string().url(),
    }),
    languages: z.array(z.object({ name: l10n, level: l10n })),
  }),
  experience: z.object({
    companies: z.array(
      z.object({
        company: z.string(),
        location: l10n,
        url: z.string().url().optional(),
        roles: z.array(
          z.object({
            title: l10n,
            start: yearMonth,
            end: yearMonth.optional(),
            mode: l10n.optional(),
            summary: l10n.optional(),
            highlights: l10nList,
            stack: z.array(z.string()).default([]),
          }),
        ),
      }),
    ),
  }),
  projects: z.object({
    items: z
      .array(
        z.discriminatedUnion('status', [
          z.object({
            slug: z.string(),
            status: z.literal('live'),
            repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
            title: z.string(),
            summary: l10n,
            stack: z.array(z.string()),
            highlights: l10nList,
            image: z.string().optional(),
          }),
          z.object({ slug: z.string(), status: z.literal('planned') }),
        ]),
      )
      .max(3),
  }),
  education: z.object({
    items: z.array(
      z.object({
        degree: l10n,
        school: z.string(),
        status: l10n,
        start: yearMonth.optional(),
        end: yearMonth.optional(),
      }),
    ),
  }),
  certificate: z.object({
    name: z.string().min(1),
    issuer: z.string().min(1),
    issued: yearMonth,
    expires: yearMonth.optional(),
    credentialId: z.string().optional(),
    url: z.string().url().optional(),
    skills: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    logo: z.string().optional(),
  }),
}

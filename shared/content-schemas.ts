import { z } from 'zod'

const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, 'must be YYYY-MM')
const l10n = z.object({ 'en-US': z.string().min(1), 'pt-BR': z.string().min(1) })
const l10nList = z.object({ 'en-US': z.array(z.string().min(1)), 'pt-BR': z.array(z.string().min(1)) })
/** Path under /public, e.g. /images/happy.webp */
const publicPath = z.string().regex(/^\/[\w./-]+$/, 'must be a path under /public, e.g. /images/x.webp')

export const schemas = {
  profile: z.object({
    name: z.string(),
    headline: l10n,
    location: l10n,
    intro: l10n,
    photo: publicPath.optional(),
    available: z.boolean().default(true),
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
        logo: publicPath.optional(),
        /** Tile colour behind the logo (the logo's own brand background). */
        logoBg: z
          .string()
          .regex(/^#[0-9a-fA-F]{6}$/)
          .optional(),
        url: z.string().url().optional(),
        roles: z
          .array(
            z.object({
              title: l10n,
              start: yearMonth,
              end: yearMonth.optional(),
              highlights: l10nList,
              stack: z.array(z.string()).default([]),
            }),
          )
          .min(1),
      }),
    ),
  }),
  projects: z.object({
    items: z
      .array(
        z.object({
          slug: z.string(),
          /** A proper name stays a plain string; a descriptive title can be localized. */
          title: z.union([z.string().min(1), l10n]),
          status: z.enum(['live', 'in-progress', 'launching-soon']),
          category: l10n,
          /** A screenshot or cover under /public; without one the slide draws a code-editor illustration. */
          image: publicPath.optional(),
          imageAlt: l10n.optional(),
          /** contain: show the whole image (e.g. a cover with a title), over a blurred copy of itself. */
          imageFit: z.enum(['cover', 'contain']).default('cover'),
          /** Background behind the image while it loads / around a contained image. */
          imageBg: z
            .string()
            .regex(/^#[0-9a-fA-F]{6}$/)
            .optional(),
          featured: z.boolean().default(false),
          private: z.boolean().default(false),
          repo: z
            .string()
            .regex(/^[\w.-]+\/[\w.-]+$/)
            .optional(),
          url: z.string().url().optional(),
          problem: l10n,
          approach: l10n,
          outcome: l10n.optional(),
          progress: l10n.optional(),
          stack: z.array(z.string()).min(1),
        }),
      )
      .min(1)
      .max(3),
  }),
  education: z.object({
    items: z.array(
      z.object({
        degree: l10n,
        school: z.string(),
        status: l10n,
        /** School logo under /public, e.g. /images/uniasselvi.webp */
        logo: publicPath.optional(),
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
    /** Optional position (1 = first) among certificates; unset ones follow, newest first. */
    order: z.number().int().positive().optional(),
    /** Badge or issuer logo under /public, e.g. /images/ibm-front-end.webp */
    logo: publicPath.optional(),
  }),
  skills: z.object({
    /** Write a skill one way everywhere: "Vue 3" → "Vue". */
    aliases: z.record(z.string().min(1), z.string().min(1)).default({}),
    /** Skills never shown (e.g. a duty rather than a skill). */
    exclude: z.array(z.string().min(1)).default([]),
    groups: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z][a-z0-9-]*$/),
          name: l10n,
          skills: z.array(z.string().min(1)).min(1),
        }),
      )
      .min(1),
  }),
}

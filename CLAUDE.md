# CLAUDE.md — Fabricio Dias da Rosa · Portfolio

Personal portfolio for **Fabricio Dias da Rosa**, Software Engineer (Vue · TypeScript · NestJS).
One-page site. Polished-product look (think Linear / Vercel / Stripe): clean, premium, alive with subtle motion.

Sources of truth for all content: the résumé (PDF) and LinkedIn. The résumé is a **reference only**: the site never
offers it for download or links to it. **Never invent** roles, dates, metrics,
projects, certificates or quotes. If something is missing, leave a `TODO(content)` and ask.

---

## 1. Stack

| Concern | Choice |
|---|---|
| Framework | **Nuxt 4** (`app/` directory), Vue 3 `<script setup lang="ts">`, TypeScript **strict** |
| i18n | `@nuxtjs/i18n` — locales `en-US`, `pt-BR`; strategy `prefix_except_default`; browser detection with cookie; `hreflang` + `og:locale` |
| Theme | `@nuxtjs/color-mode` — `system` / `light` / `dark`, `classSuffix: ''` → `.dark` on `<html>` |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`), themed only through CSS variables in `app/assets/css/tokens.css` |
| UI primitives | Reka UI (accordion, tabs, dialog, tooltip) — headless, styled by us |
| Carousel | `embla-carousel-vue` |
| Content | `@nuxt/content` v3, **data collections** (YAML) validated with zod in `content.config.ts` |
| Images / fonts / SEO | `@nuxt/image`, `@nuxt/fonts`, `@nuxtjs/sitemap`, `nuxt-og-image` (optional) |
| Icons | `@nuxt/icon` (Lucide set) |
| Tests | Vitest + `@nuxt/test-utils` (units), Playwright (smoke: both locales × both themes) |
| Output | Static: `nuxt generate` → GitHub Pages via GitHub Actions, plus a **weekly scheduled rebuild** |

Package manager: **pnpm**. Node 22 LTS. TypeScript pinned to 5.9 (vue-tsc does not support TS 7 yet).

## 2. Commands

```bash
pnpm dev            # local dev
pnpm build          # nuxt generate (static)
pnpm preview        # serve .output/public
pnpm lint           # eslint (@nuxt/eslint) + prettier check
pnpm typecheck      # nuxi typecheck
pnpm test           # vitest
pnpm test:e2e       # playwright
pnpm cert:new       # scaffold a new certificate YAML (see §6)
```

## 3. Folder structure

```
app/
  app.vue
  pages/index.vue                 # composes the sections in order
  components/
    layout/   AppHeader.vue AppFooter.vue LangSwitch.vue ThemeToggle.vue
    section/  SectionHero.vue SectionExperience.vue SectionProjects.vue ProjectCard.vue
              SectionCertificates.vue SectionContact.vue
    ui/       UiSectionHeader.vue UiCard.vue UiChip.vue
              UiCarousel.vue UiButton.vue
  composables/ useLocalized.ts useGithubRepo.ts useSectionObserver.ts
  assets/css/  tokens.css main.css
  types/       content.ts
content/
  profile.yml          # name, headline, summary, contact links, languages
  experience.yml
  projects.yml
  education.yml
  certificates/        # ONE FILE PER CERTIFICATE (see §6)
    _template.yml
i18n/locales/ en-US.json pt-BR.json   # UI strings only (nav, labels, buttons) — no CV content
server/api/github/[repo].get.ts       # build-time GitHub stats, prerendered
scripts/new-certificate.mjs
content.config.ts
```

## 4. Page map (top → bottom)

No testimonials, no services, no skills section (tech is shown as chips on roles and projects). Each section has an
`id` for anchors. **No numbering or small labels above section titles.**

| # | Section | Component pattern | Content |
|---|---|---|---|
| — | Header | Sticky, transparent over the hero, blurred bar once scrolled; pill nav with a sliding active indicator | Nav · PT/EN switch · theme toggle (no résumé download) |
| — | Hero | Full-height, faint grid + accent glow, staggered entrance | "Open to remote" pill · **name as h1** · summary from `profile.yml` · 2 CTAs. No role line, no KPIs |
| — | Experience | **Company tabs**: company list left (sticky, sliding indicator), details right; content re-animates on switch | Minha Visita (Software Engineer; Technical Support & Systems Analyst) · Happy (Instructor) |
| — | Projects | **Carousel**, 3 slots, spotlight cards | Timeways API + 2 `planned` slots (see §7) |
| — | Certificates & education | Education + languages left, certificate grid right, "show all" | From `content/certificates/*.yml` + `education.yml` |
| — | Contact | Centered closing headline on grid + glow | Email (copy button) · LinkedIn · GitHub |
| — | Footer | Slim bar | © · "last updated" (build date) · GitHub · LinkedIn · back to top |

## 5. Content model

All CV content lives in `content/*.yml`. Translatable strings use a localized object:

```ts
// app/types/content.ts
export type Locale = 'en-US' | 'pt-BR'
export type L10n = Record<Locale, string>      // both keys required
```

`useLocalized()` returns `t(value: L10n | string)` that picks the active locale (falls back to `en-US`).
Proper names (companies, tech, certificate titles) stay plain strings.

Facts from the résumé to seed the files:

- **Minha Visita** — Software Engineer, Nov 2024 – Jul 2026, Novo Hamburgo, RS (hybrid). Cloud SaaS for field teams.
  Highlights: Vue 3 + Quasar + Capacitor apps (GPS, camera, push, background tasks, offline-first sync);
  App Store / Google Play releases; PHP REST → NestJS + GraphQL migration + internal typed fragments tool;
  GraphQL schema co-design; Outlook-style recurrence scheduler with i18n in 3 languages; Cypress E2E gated in CD + Jest;
  −40% load time; dozens of production incidents resolved; promoted to Core Engineering within 2 months.
- **Minha Visita** — Technical Support & Systems Analyst, Sep 2024 – Nov 2024.
- **Happy** — Computer Science & Game Development Instructor, Feb 2023 – Aug 2024, Porto Alegre, RS. 40+ students.
- **Education** — Tecnologia em Jogos Digitais, UNIASSELVI (completed, diploma pending).
- **Languages** — Portuguese (native), English (C1).

## 6. Certificates — add them anytime, no code changes

Each certificate is **one YAML file** in `content/certificates/`. The section reads the whole folder, validates
each file with zod, sorts by `issued` (newest first), shows `featured` ones first and collapses the rest behind
"Show all (N)". When the folder holds no certificates, the section shows only Education and hides the certificate rail.

File name: `YYYY-MM-issuer-short-name.yml` (e.g. `2026-12-udemy-ultimate-csharp.yml`).

```yaml
# content/certificates/_template.yml  (files starting with _ are ignored)
name: Ultimate C# Masterclass            # as printed on the certificate
issuer: Udemy
issued: 2026-01                          # YYYY-MM
expires:                                 # optional, YYYY-MM
credentialId:                            # optional
url:                                     # optional verify link
skills: [C#, ASP.NET Core, EF Core]      # optional, shown as chips
featured: false                          # optional, pin to the top
logo:                                    # optional, path under /public/logos
```

Schema (in `shared/content-schemas.ts`, used by `content.config.ts` and `modules/content-guard.ts`), collection `certificates`, `type: 'data'`, `source: { include: 'certificates/*.yml', exclude: ['certificates/_*.yml'] }` (the `[!_]` glob is mis-parsed by Nuxt Content):
`name` string, `issuer` string, `issued` `/^\d{4}-\d{2}$/`, `expires?` same, `credentialId?` string,
`url?` url, `skills` string[] default `[]`, `featured` boolean default `false`, `logo?` string.
A bad file must **fail the build** with a clear message — never render half a card.

`pnpm cert:new` (`scripts/new-certificate.mjs`) asks for name, issuer and date, then writes a file from the template.

Seed: Ultimate C# Masterclass (Udemy). The rest come from LinkedIn — `TODO(content)`.

### Adding certificates with Claude

LinkedIn pages need a login, so Claude cannot read them. Instead the user pastes what they have (text copied from
LinkedIn → Licenses & certifications, a screenshot of the certificate, or a verify link they share). Then Claude:

1. Writes **one file per certificate** in `content/certificates/`, named `YYYY-MM-issuer-short-name.yml` from §6.
2. Copies `name`, `issuer`, `issued`, `expires`, `credentialId` and `url` **exactly as given**. An optional field that wasn't
   given is left out. If `issued` (month and year) is missing, Claude asks rather than guessing.
3. Adds `skills` only from skills listed on the certificate or named by the user. `featured` stays `false` unless asked.
4. Runs `pnpm test` (validates every certificate against the schema and the file-name rule), then reports the files added.

## 7. Projects — 3 slots

`content/projects.yml`, ordered list under an `items:` key (data files must be objects), max 3 shown in the carousel:

```yaml
- slug: timeways-api
  status: live                      # live | planned
  repo: Fabriciodr01/timeways-api
  title: Timeways API
  summary: { en-US: "...", pt-BR: "..." }
  stack: [C#, ASP.NET Core, EF Core, PostgreSQL, JWT, xUnit, Testcontainers, Docker]
  highlights: { en-US: [...], pt-BR: [...] }   # 8 JWT-secured endpoints, FluentValidation, unit + integration tests, Docker Compose, GitHub Actions CI
  image:                            # optional screenshot
- slug: slot-2
  status: planned
- slug: slot-3
  status: planned
```

- `live` cards show stack chips, ⭐ stars, primary language and last push, read from GitHub at build time
  (`server/api/github/[repo].get.ts`, prerendered; uses `GITHUB_TOKEN` when present). If the GitHub request fails,
  the build still passes and the card simply hides the stats.
- `planned` cards render a quiet "Coming soon" state (outlined, no fake content).
  To publish a project, change its `status` to `live` and fill in the fields.

## 8. Design system

Tokens live only in `tokens.css` as CSS variables; Tailwind reads them through `@theme`. No raw hex in components.

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#FAFAFA` | `#08090B` |
| `--surface` | `#FFFFFF` | `#0F1115` |
| `--border` | `#E6E7EA` | `#1F232A` |
| `--text` | `#0B0D10` | `#EDEEF0` |
| `--text-muted` | `#5B6270` | `#8B93A1` |
| `--accent` | `#0A6CFF` *(TBD)* | `#4D8DFF` *(TBD)* |
| `--success` | `#16A34A` | `#34D399` |

- **Type:** Inter (UI/headings, tight tracking), IBM Plex Mono (dates, metadata, chips). Large headlines ending in a period
  ("Experience.") with a subtle top-to-bottom text gradient.
- **Grid:** 12 columns, 8px spacing base, max content width 1200px.
- **Shape:** radius 8–12px for cards, pill-shaped buttons/chips/nav, 1px borders, soft shadows; lift + stronger shadow on hover.
  Allowed effects, kept subtle: faint masked grid, blurred accent glow (hero, contact), cursor-following card spotlight
  (`v-spotlight`), header backdrop blur. No loud multi-color gradients.
- **Color use:** one accent (links, active states, primary button, glow, focus rings) plus a `--success` green for status
  pills ("open to remote", "live", "completed"). Colors only via tokens.
- **Motion:** expressive but quick: `--ease-out` (expo), 200–300ms for hover/state, 500–700ms for entrances.
  Hero staggers in on load (`.animate-rise` + `--d`); sections reveal on scroll with stagger (`v-reveal="i"`, only for
  elements below the fold, never on the element that also lifts on hover); tab panels re-animate on switch.
  Disable all non-essential motion under `prefers-reduced-motion`.
- **Theme:** no flash of the wrong theme (color-mode inline script); theme toggle and lang switch keep the scroll position.

## 9. Conventions

- Components: PascalCase files, `<script setup lang="ts">`, typed `defineProps<…>()`; no `any`.
- No CV text in components or locale JSON — UI strings only in `i18n/locales/*.json`, content in `content/`.
- Every new UI string goes into **both** locale files (CI checks that their keys match).
- Accessibility: semantic landmarks, one `h1`, visible focus, carousel and accordion fully keyboard-operable,
  `aria-live` for carousel position, color contrast AA in both themes.
- Images via `<NuxtImg>` with width/height; lazy below the fold.
- Commits: Conventional Commits.

## 10. Open decisions (defaults in place until confirmed)

- Default locale at `/`: **en-US** (pt-BR at `/pt-br`; locale *code* is `pt-br`, its language tag `pt-BR` keys content). Browser-language redirect runs in an inline script before hydration (app.vue), not in @nuxtjs/i18n. Change `defaultLocale` in `nuxt.config.ts` if needed.
- Accent color: blue `#0A6CFF` / `#4D8DFF` (dark) placeholder.
- Hosting: GitHub Pages; `app.baseURL` from env `NUXT_APP_BASE_URL` (current site lives at `/portifolio/`). Custom domain later via `public/CNAME`.

## 11. Build phases & Definition of Done

1. **Scaffold** — Nuxt 4 + modules, strict TS, ESLint/Prettier, tokens, color-mode, i18n, CI (lint · typecheck · test · build).
2. **Content** — `content.config.ts` schemas, YAML seeded from §5, certificates folder + template + `cert:new`.
3. **Layout** — header, footer, section shell, `UiSectionHeader`, anchor nav with active state.
4. **Sections** — Hero → Experience → Projects (with GitHub stats) → Certificates → Contact.
5. **Polish** — motion, reduced motion, dark-mode QA, keyboard paths, SEO/OG per locale, sitemap, `hreflang`.
6. **Ship** — GitHub Pages workflow + weekly cron rebuild.

Done means: Lighthouse ≥ 95 in all four categories (mobile), zero type errors, Playwright smoke green for
`en-US`/`pt-BR` × `light`/`dark`, no console errors, and every section renders correctly with **zero**
certificates and with **many** certificates.

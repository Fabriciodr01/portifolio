# CLAUDE.md — Fabricio Dias da Rosa · Portfolio

One-page personal portfolio for **Fabricio Dias da Rosa**, Full-stack Software Engineer. Live at
`fabriciodr01.github.io/portifolio`. Warm, modern look: off-white / near-black, one orange accent, Geist type.

Sources of truth for content: the résumé (PDF) and LinkedIn. The résumé is a **reference only**: the site never offers
it for download or links to it. **Never invent** roles, dates, metrics, employment types, projects, certificates or quotes.
If something is missing, leave a `TODO(content)` and ask. No statistics/KPI tiles anywhere.

---

## 1. Stack

| Concern  | Choice                                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------------------ |
| App      | **Nuxt 4** (`app/` dir), Vue 3 `<script setup lang="ts">`, TypeScript **strict**, pnpm, Node 22              |
| i18n     | `@nuxtjs/i18n`: `en-US` at `/`, `pt-br` at `/pt-br` (content keyed by tag `pt-BR`); detection inline in `app.vue` |
| Theme    | `@nuxtjs/color-mode`: system / light / dark, `.dark` on `<html>`                                             |
| Styling  | Tailwind CSS v4; every colour is a CSS variable in `app/assets/css/tokens.css`, mapped in `main.css @theme`  |
| Fonts    | `@nuxt/fonts` with the **npm** provider: `@fontsource-variable/geist` + `geist-mono` (self-hosted, no Google) |
| UI       | Reka UI (dialogs for mobile menu + search), `embla-carousel-vue` (projects), `@nuxt/icon` (Lucide)           |
| Content  | `@nuxt/content` v3 YAML data collections, validated by zod (`shared/content-schemas.ts`) + `modules/content-guard.ts` |
| Images   | `@nuxt/image` with provider `none`: files in `public/images/` are pre-optimised WebP; always `:src="asset(path)"` (adds the base URL) |
| Tests    | Vitest (schemas, content files, images exist), Playwright (desktop light, desktop dark, mobile Pixel 7)       |
| Output   | `nuxt generate` → GitHub Pages via Actions (`NUXT_APP_BASE_URL=/portifolio/`)                               |

TypeScript pinned to 5.9 (vue-tsc does not support TS 7 yet).

## 2. Commands

```bash
pnpm dev            # local dev
pnpm build          # nuxt generate (static); set NUXT_APP_BASE_URL=/portifolio/ to mirror Pages
pnpm preview        # serve .output/public under /portifolio/ on :4173
pnpm lint           # eslint + prettier check
pnpm typecheck
pnpm test           # vitest
pnpm test:e2e       # playwright (needs a build)
pnpm i18n:check     # both locale files have the same keys
pnpm cert:new       # scaffold a certificate YAML (see §6)
```

## 3. Structure

```
app/
  app.vue  pages/index.vue           # index composes: Hero → Projects → Experience → Certificates → Contact
  components/
    layout/     AppHeader (floating pill, ⌘K, hamburger < lg) · MobileMenu · SearchPalette · LangSwitch · ThemeToggle · AppFooter
    section/    SectionHero · SectionProjects (Embla) · ProjectCard · ProjectIllustration · SectionExperience · SectionCertificates · SectionContact
    experience/ Logo · RoleBody
    ui/         UiButton · UiChip · UiSectionTitle
  composables/  useLocalized (t, tl, month, monthSpan) · useProfile · useSectionObserver
  plugins/      reveal (v-reveal scroll fade-in) · lang-scroll (keeps the section in view across a language switch)
  utils/        sections.ts (SECTION_IDS = nav order) · asset.ts
content/        profile.yml · projects.yml · experience.yml · education.yml · certificates/*.yml
public/images/  profile · minha-visita · happy · timeways-cover · clube-garimpo-login · ibm-front-end (.webp)
i18n/locales/   en-US.json · pt-BR.json   # UI strings only, never CV content
```

## 4. Page

| Section      | Pattern                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Header       | Floating rounded bar: FR badge · nav (lg+) · Search ⌘K / Ctrl K / `/` · EN·PT · theme · "Let's talk". Below lg: search, theme, hamburger (menu holds nav, EN·PT, Let's talk) |
| Hero         | Centered: round photo (orange ring, pulsing green "available" dot) · h1 name · headline · location (accent text) · intro · 2 buttons · LinkedIn/GitHub/email |
| Projects     | Carousel, slides 92% (mobile) / 86% (md+) with a peek; counter + ←/→ in the title row, dots below. Slide: image (or code-editor illustration) + Problem / Approach / Outcome or Status, stack chips, Repository / Visit. Side by side from `lg`, stacked below |
| Experience   | LinkedIn-style: one card; multi-role company = company header + roles on a dotted timeline; single role = role as heading. Durations computed inclusively ("1 yr 9 mos") |
| Certificates | Grid, newest first (featured first if set), then the degree card with languages; "Show all" after 6 |
| Contact      | Dark rounded panel, orange ring, "Have a product in mind?", one "Email me" button |
| Footer       | © year · Built with Nuxt · LinkedIn · GitHub · Back to top |

## 5. Design rules

- Tokens (light / dark) live only in `tokens.css`: bg `#F5F4F1`/`#0C0B0A`, surface `#FFF`/`#161412`, border `#E6E3DD`/`#2A2623`,
  text `#141210`/`#F1EEEA`, muted `#4D4842`/`#ADA69D`, accent `#FF7A1A` (fills only; text on it `#141210`), accent text
  `#A8400A`/`#FFA466` (AA on bg). No raw hex in components except fixed illustration art and content-provided `imageBg`/`logoBg`.
- Radius: cards 24px, slides 28px, pills/buttons full. Soft shadow in light, none in dark.
- **Background stays plain**: no glows, dot grids, floating symbols, watermarks or section bands (all tried and rejected).
- Section titles: no eyebrow labels, no trailing periods.
- Motion: hero items rise in sequence; green dot pulses; `.card-lift` lifts 4px on hover; `.press` scales .97; `v-reveal`
  on section content; contact ring drifts. All off under `prefers-reduced-motion`.
- Mobile first: check 390px, 768px and 1440px. No horizontal overflow (an e2e test enforces it). Touch targets ≥ 40px.

## 6. Content

Localized strings are `{ en-US: "...", pt-BR: "..." }`; proper names stay plain strings. Every new UI string goes into
**both** locale files.

### Projects (`content/projects.yml`, max 3, shown in order)

```yaml
- slug: timeways-api
  title: Timeways API                 # string, or { en-US, pt-BR } for descriptive titles
  status: live                        # live | in-progress | launching-soon
  featured: true                      # dark inverse slide
  private: false                      # true: no repo link, "Source is private until launch."
  category: { en-US: ..., pt-BR: ... }
  image: /images/timeways-cover.webp  # omit → code-editor illustration
  imageAlt: { en-US: ..., pt-BR: ... }
  imageBg: '#2A231C'
  imageFit: contain                   # contain: whole image over a blurred copy (covers with titles); default cover
  repo: Fabriciodr01/timeways-api     # optional
  url: https://...                    # optional live link → "Visit"
  problem / approach: { en-US, pt-BR } # required
  outcome: { en-US, pt-BR }           # optional, shown as "Outcome"
  progress: { en-US, pt-BR }          # optional, shown as "Status"
  stack: [C#, ASP.NET Core, ...]
```

### Experience (`content/experience.yml`)

Companies newest first, each with `logo` (`/images/...webp`), `logoBg`, `location`, and `roles` newest first
(`title`, `start`/`end` as `YYYY-MM`, `highlights`, `stack`).

### Certificates — add them anytime, no code changes

One YAML file per certificate in `content/certificates/`, named `YYYY-MM-issuer-short-name.yml` (prefix must equal
`issued`). Files starting with `_` are ignored. Fields: `name`, `issuer`, `issued` (YYYY-MM), optional `expires`,
`credentialId`, `url` (verify link), `skills[]`, `featured` (default false), `logo` (badge under `/images/`).
A bad file fails the build with a clear message.

**Adding certificates with Claude:** LinkedIn needs a login, so the user pastes text from Licenses & certifications, a
screenshot, or a verify link. Claude then writes one file per certificate, copies fields **exactly as given**, leaves
out optional fields that weren't given, asks if the issue month/year is missing, adds `skills` only from the
certificate or the user, saves a badge image (if given) as 128px WebP in `public/images/`, and runs `pnpm test`.

## 7. Conventions

- `<script setup lang="ts">`, typed `defineProps<…>()`, no `any`. Components auto-import by folder (`SectionProjectCard`, `ExperienceLogo`).
- No CV text in components or locale JSON.
- A11y: one `h1`, landmarks, visible focus, carousel keyboard-operable with `aria-live` position, dialogs trap focus and
  return it, contrast AA in both themes.
- Images: `<NuxtImg :src="asset('/images/x.webp')" width height>`; lazy below the fold.
- Git: branch + pull request, Conventional Commits; CI must pass before merge.

## 8. Done means

Matches the design in both themes and both languages at 390 / 768 / 1440px; lint, typecheck, unit and e2e green; no
console errors; no horizontal overflow; deployed to GitHub Pages.

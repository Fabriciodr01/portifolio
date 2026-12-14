# CLAUDE.md — Fabricio Dias da Rosa · Portfolio

One-page personal portfolio for **Fabricio Dias da Rosa**, Full-stack Software Engineer. Live at
`fabriciodr01.github.io/portifolio`. Warm, modern look: off-white / near-black, one orange accent, Instrument Sans type (Geist Mono for dates, tags and the skills transmission).

Sources of truth for content: the résumé (PDF) and LinkedIn. The résumé is a **reference only**: the site never offers
it for download or links to it. **Never invent** roles, dates, metrics, employment types, projects, certificates or quotes.
If something is missing, leave a `TODO(content)` and ask. No statistics/KPI tiles anywhere.

---

## 1. Stack

| Concern  | Choice                                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------------------ |
| App      | **Nuxt 4** (`app/` dir), Vue 3 `<script setup lang="ts">`, TypeScript **strict**, pnpm, Node 22              |
| i18n     | `@nuxtjs/i18n`: `en-US` at `/`, `pt-br` at `/pt-br` (content keyed by tag `pt-BR`); detection inline in `app.vue` |
| Theme    | `@nuxtjs/color-mode`: light / dark toggle, starts from the browser setting; `.dark` on `<html>`                                           |
| Styling  | Tailwind CSS v4; every colour is a CSS variable in `app/assets/css/tokens.css`, mapped in `main.css @theme`  |
| Fonts    | `@nuxt/fonts` with the **npm** provider: `@fontsource-variable/instrument-sans` + `geist-mono` (self-hosted, no Google) |
| UI       | Reka UI (mobile menu dialog), `embla-carousel-vue` (projects), `@nuxt/icon` (Lucide) |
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
  app.vue  pages/index.vue           # index composes: Hero → Projects → Experience → Skills → Certificates → Contact
  components/
    layout/     AppHeader (floating pill, hides on scroll down, hamburger < lg) · MobileMenu · LangSwitch · ThemeToggle · AppFooter · BackToTop
    section/    SectionHero · SectionProjects (Embla) · ProjectCard · ProjectIllustration · SectionExperience · SectionSkills · SectionCertificates · SectionContact
    experience/ Logo · RoleBody
    ui/         UiButton · UiChip · UiSectionTitle
  composables/  useLocalized (t, tl, month, monthSpan) · useProfile · useSectionObserver
  plugins/      reveal (v-reveal scroll fade-in) · lang-scroll (keeps the section in view across a language switch)
  utils/        sections.ts (SECTION_IDS = nav order) · asset.ts · force-layout.ts (seeded skill layout)
content/        profile.yml · projects.yml · experience.yml · education.yml · skills.yml · certificates/*.yml
shared/         content-schemas.ts (zod) · skill-graph.ts (skills, uses and links derived from the content)
public/images/  profile · minha-visita · happy · timeways-cover · clube-garimpo-login · ibm-front-end · claude-code-101 · udemy-ultimate-csharp · uniasselvi (.webp)
i18n/locales/   en-US.json · pt-BR.json   # UI strings only, never CV content
```

## 4. Page

| Section      | Pattern                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Header       | Compact pill centred at the top, hidden while scrolling down and shown on scroll up: nav (lg+) · EN·PT · light/dark · "Let's talk". Below lg: a small right-aligned pill with theme + hamburger (menu holds nav, EN·PT, Let's talk). No name/badge, no search |
| Hero         | Centered: round photo (orange ring, no status dot) · h1 name · headline · location (accent text) · intro · 2 buttons · LinkedIn/GitHub/email |
| Projects     | Carousel (no auto-scroll, no loop), focused slide centred (first/last align to the edge); slides 88% (mobile) / 92% (md+), all the same height, neighbours peek on both sides; no numbering; ←/→ appear on the hovered half when that direction is possible (hover devices), dots below, arrow keys work. Each unfocused slide fades into `--bg` from the side you see (per-slide overlay, so a fade never shows over empty space). Slide: image (or code-editor illustration) + Problem / Approach / Outcome or Status, stack chips, Repository / Visit. Side by side from `lg`, stacked below |
| Experience   | Left-aligned timeline, one row per role (newest first), flowing with the page (no pinning: tried and replaced). From 900px: meta (logo, company · location, role, dates + inclusive duration such as "1 yr 9 mos") right-aligned in the left column, bullets + stack chips (max 640px) on the right; the line sits under the end of the title's last word (`--lx` = measured title width, min 300px). Below 900px the line is on the left. A grey track with an orange fill follows the reading mark (55% of the viewport); a role turns on (full opacity, orange dot) as it passes the mark |
| Skills       | "What I work with": full-bleed 640px field. Pills placed by a seeded force layout (computed once, frozen), only the maximum spanning tree of links visible at rest; hover/focus/tap a skill to fill it orange, draw orange lines out to its connections, and type a transmission ("Skill · used in … Often paired with …", max two lines) in the bottom zone. Group filters on top. Dot grid background with an accent glow around the pointer. Below 640px: filters scroll sideways, transmission between rules, pills grouped under headings |
| Certificates | List / Cards switch beside the title (Cards default, remembered in `localStorage.certView`). The UNIASSELVI degree leads as a **gold** card (with the languages line), then certificates featured first, then newest; dates are not shown. Cards: one horizontal scroll-snap row of small (~240px) cards with edge fades; List: hairline rows with a 96px badge in a scrolling box. Hovering grows the whole card. Badges shine once on entering the view, then one every 2.6s |
| Contact      | Dark rounded panel, orange ring, "Have a product in mind?", one "Email me" button |
| Footer       | Centered "© year name · Built with Nuxt" only. A subtle round up-arrow (`LayoutBackToTop`) fades in at the bottom right when the reader reaches the end of the page (lg+ only) |

## 5. Design rules

- Tokens (light / dark) live only in `tokens.css`: bg `#F5F4F1`/`#0C0B0A`, surface `#FFF`/`#161412`, border `#E6E3DD`/`#2A2623`,
  text `#141210`/`#F1EEEA`, muted `#4D4842`/`#ADA69D`, accent `#FF7A1A` (fills only; text on it `#141210`), accent text
  `#A8400A`/`#FFA466` (AA on bg). Gold (degree card only): `--gold`, `--gold-soft`, `--gold-text`. No raw hex in components except fixed illustration art and content-provided `imageBg`/`logoBg`.
- Radius: cards 24px, slides 28px, pills/buttons full. Soft shadow in light, none in dark.
- **Background stays plain**: no glows, dot grids, floating symbols, watermarks or section bands (all tried and rejected). The one exception is the Skills field's dot grid and pointer glow.
- Section titles: no eyebrow labels, no trailing periods.
- Motion: hero items rise in sequence; `.card-lift` lifts 4px on hover; the experience fill follows the scroll; skill lines draw out and the transmission types itself; certificate badges shine and cards grow on hover; `.press` scales .97; `v-reveal`
  on section content; contact ring draws itself in (SVG stroke) when the banner scrolls into view and leans slightly toward the pointer; theme switch reveals the new theme as a circle growing from the toggle
  (View Transitions API, instant where unsupported). All off under `prefers-reduced-motion`.
- Page renders at 100% (an 80% desktop zoom was tried and rejected). No section snapping (tried and rejected).
- Section rhythm: every section after the hero is followed by exactly `mb-[15vh]` (Contact: none), with no other top/bottom padding adding to it. Every section lands `--section-gap` below the header (`scroll-padding-top`, in `tokens.css`).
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
  private: false                      # true: no repo link, "The source code is private."
  category: { en-US: ..., pt-BR: ... }
  image: /images/timeways-cover.webp  # omit → code-editor illustration
  imageAlt: { en-US: ..., pt-BR: ... }
  imageBg: '#EAD7BC'
  imageFit: contain                   # contain: fills the stacked panel (< lg), framed and inset over a blurred, dimmed copy of itself side by side (lg+) so a wide cover keeps its title; default cover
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

### Skills (`content/skills.yml`)

The skills section is derived, never hand-written: every role `stack`, project `stack` and certificate `skills` is one
use. `skills.yml` holds `aliases` (e.g. `Vue 3: Vue`), `exclude` (e.g. `Production support`) and `groups` (id, localized
name, skills) for the filters. A skill used in the content but in no group (or in two) fails the build: add it to a
group when adding a new stack item.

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

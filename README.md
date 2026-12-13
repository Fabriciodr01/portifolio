# Fabricio Dias da Rosa — Portfolio

One-page portfolio (EN / PT-BR, light / dark) built with Nuxt 4, statically generated and deployed to
GitHub Pages: **https://fabriciodr01.github.io/portifolio/**

## Develop

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static site in .output/public (set NUXT_APP_BASE_URL=/portifolio/ to mirror Pages)
pnpm preview      # serves the build under /portifolio/ on http://localhost:4173
pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e
```

## Edit content

All résumé content lives in `content/*.yml` (both languages side by side). UI labels live in
`i18n/locales/*.json`. A file that doesn't match its schema stops the build with a message naming the field.

| What                                            | Where                                                             |
| ----------------------------------------------- | ----------------------------------------------------------------- |
| Name, headline, KPIs, contact, languages        | `content/profile.yml`                                             |
| "What I do" cards                               | `content/services.yml`                                            |
| Jobs                                            | `content/experience.yml`                                          |
| Projects (max 3; `planned` shows "Coming soon") | `content/projects.yml`                                            |
| Skills                                          | `content/skills.yml`                                              |
| Education                                       | `content/education.yml`                                           |
| Certificates (one file each)                    | `content/certificates/` — run `pnpm cert:new`                     |
| Résumé PDFs                                     | `public/resume/` (the header button appears once the file exists) |

## Deploy

Pushing to `master` runs lint, typecheck, unit + e2e tests, builds and deploys to GitHub Pages.
A weekly scheduled run (Mondays 06:00 UTC) rebuilds to refresh GitHub stats and the "last updated" date.

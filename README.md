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

All CV content lives in `content/*.yml` (both languages side by side). UI labels live in
`i18n/locales/*.json`. A file that doesn't match its schema stops the build with a message naming the field.

| What                                             | Where                                         |
| ------------------------------------------------ | --------------------------------------------- |
| Name, headline, intro, photo, contact, languages | `content/profile.yml`                         |
| Jobs (companies → roles, with logos)             | `content/experience.yml`                      |
| Projects carousel (max 3 slides)                 | `content/projects.yml`                        |
| Education                                        | `content/education.yml`                       |
| Certificates (one file each)                     | `content/certificates/` — run `pnpm cert:new` |
| Images (logos, covers, photo, badges)            | `public/images/` (WebP at display size)       |

## Deploy

Pull requests run CI (locale keys, lint, typecheck, unit + e2e tests, build). Merging to `master` runs the same
checks, then deploys to GitHub Pages.

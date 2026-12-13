// Fails when en-US and pt-BR locale files do not have exactly the same keys.
import { readFileSync } from 'node:fs'

const load = (l) => JSON.parse(readFileSync(new URL(`../i18n/locales/${l}.json`, import.meta.url), 'utf8'))
const keys = (o, p = '') =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]))

const [en, pt] = ['en-US', 'pt-BR'].map((l) => new Set(keys(load(l))))
const missing = [
  ...[...en].filter((k) => !pt.has(k)).map((k) => `pt-BR missing ${k}`),
  ...[...pt].filter((k) => !en.has(k)).map((k) => `en-US missing ${k}`),
]
if (missing.length) {
  console.error(missing.join('\n'))
  process.exit(1)
}
console.log(`locale keys match (${en.size})`)

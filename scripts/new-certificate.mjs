#!/usr/bin/env node
// pnpm cert:new — asks for name, issuer and date, then writes content/certificates/YYYY-MM-issuer-short-name.yml
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { stdin as input, stdout as output } from 'node:process'

const rl = createInterface({ input, terminal: false })
const inputLines = rl[Symbol.asyncIterator]()
const question = async (q) => {
  output.write(q)
  const { value, done } = await inputLines.next()
  if (done) {
    console.error('\n✗ input ended')
    process.exit(1)
  }
  if (!input.isTTY) output.write(value + '\n')
  return value
}
const ask = async (q, { required = true, pattern, hint } = {}) => {
  for (;;) {
    const a = (await question(q)).trim()
    if (!a && !required) return ''
    if (a && (!pattern || pattern.test(a))) return a
    console.log(hint ?? '  required')
  }
}
const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const q = (s) => JSON.stringify(s)

const name = await ask('Certificate name (as printed): ')
const issuer = await ask('Issuer: ')
const issued = await ask('Issued (YYYY-MM): ', {
  pattern: /^\d{4}-(0[1-9]|1[0-2])$/,
  hint: '  use YYYY-MM, e.g. 2026-01',
})
const url = await ask('Verify URL (optional): ', {
  required: false,
  pattern: /^https?:\/\/\S+$/,
  hint: '  must start with http(s)://',
})
const credentialId = await ask('Credential ID (optional): ', { required: false })
const skills = (await ask('Skills, comma separated (optional): ', { required: false }))
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
const featured = /^y/i.test(await ask('Featured? (y/N): ', { required: false }))
rl.close()

const short = slug(name).split('-').slice(0, 4).join('-')
const file = join(
  import.meta.dirname,
  '..',
  'content',
  'certificates',
  `${issued}-${slug(issuer)}-${short}.yml`,
)
if (existsSync(file)) {
  console.error(`\n✗ ${file} already exists`)
  process.exit(1)
}

const lines = [
  `name: ${q(name)}`,
  `issuer: ${q(issuer)}`,
  `issued: ${issued}`,
  credentialId && `credentialId: ${q(credentialId)}`,
  url && `url: ${url}`,
  `skills: [${skills.map(q).join(', ')}]`,
  `featured: ${featured}`,
].filter(Boolean)
writeFileSync(file, lines.join('\n') + '\n')
console.log(`\n✓ wrote ${file}\n  Run pnpm dev to see it; a bad field fails the build with a clear message.`)

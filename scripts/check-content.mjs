import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const content = await readFile(new URL('src/data/profile.ts', root), 'utf8')
assert(
  !/jiangyue|jyzheng|nim-fawn|TODO|your@email/i.test(content),
  'Replace all inherited profile content.',
)

// public/ is published as is: only the CV and first-author paper PDFs belong there.
const cvPath = 'jerry-hance-su-cv.pdf'
const publicFiles = await readdir(new URL('public/', root), { recursive: true })
for (const file of publicFiles) {
  assert(
    file === cvPath || file === 'papers' || /^papers\/[\w.-]+\.pdf$/.test(file),
    `Unexpected file in public/: ${file}`,
  )
}
assert(content.includes(`cv: '/${cvPath}'`), 'The profile must link the CV.')
const linkedPapers = [...content.matchAll(/pdf: '\/(papers\/[^']+)'/g)].map(
  ([, path]) => path,
)
for (const file of publicFiles.filter((file) => file.endsWith('.pdf'))) {
  const bytes = await readFile(new URL(`public/${file}`, root))
  assert(bytes.subarray(0, 5).toString() === '%PDF-', `${file} must be a PDF.`)
  assert(
    file === cvPath || linkedPapers.includes(file),
    `${file} is not linked from the profile.`,
  )
}
for (const path of linkedPapers) {
  assert(publicFiles.includes(path), `Missing public/${path}.`)
}

// The public CV must match the private original, minus the phone number.
const extractText = (url) =>
  execFileSync('pdftotext', ['-raw', fileURLToPath(url), '-'], {
    encoding: 'utf8',
  })
const phone =
  /(?<!\d)(?:\+?1[ .-]?)?(?:\(\d{3}\)\s*|\d{3}[ .-])\d{3}[ .-]\d{4}(?!\d)/g
const publicText = extractText(new URL(`public/${cvPath}`, root))
assert(!publicText.match(phone), 'The public CV must omit phone numbers.')
const source = new URL('cv/cv.pdf', root)
if (existsSync(source)) {
  assert.equal(
    publicText.replace(/\s+/g, ''),
    extractText(source).replace(phone, '').replace(/\s+/g, ''),
    'Run npm run cv:sync to update the public CV.',
  )
}
console.log(
  'Content checks passed: personalized profile, only intended public files, current email-only CV.',
)

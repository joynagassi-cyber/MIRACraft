#!/usr/bin/env node
// SBOM SPDX 2.3 des dépendances npm, déterministe : aucune horloge implicite,
// l'horodatage vient de SOURCE_DATE_EPOCH (1970 par défaut).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const root = new URL('..', import.meta.url)
const lock = JSON.parse(readFileSync(new URL('package-lock.json', root), 'utf8'))
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))

// Politique de licences : permissif strict (RND-PROP-139). Toute licence hors de cette
// liste (copyleft, non commerciale, ou inconnue) est à instruire et fait échouer le contrôle.
// MPL-2.0 est un copyleft de fichier : exclu de la production par la politique A.
const COPYLEFT = /^(A?GPL|LGPL|SSPL|CC-BY-(NC|SA)|OSL|EPL|MPL)/i

// Les licences permissives admises en production (MIT, ISC, Apache-2.0, BSD, 0BSD, Unlicense…).
const PERMISSIVE = /^(MIT|ISC|Apache-2\.0|BSD-[234]-Clause|0BSD|Unlicense|BlueOak-1\.0\.0|CC-BY-4\.0|Python-2\.0|Zlib|CC0-1\.0|WTFPL|AFL-2\.1|BSD-3-Clause-Clear)$/i

// Dérogations écrites : une licence non permissive admise seulement si elle n'est pas
// distribuée (dépendance de développement) ou si le choix est explicite (expression à OR).
const UNKNOWN = 'NOASSERTION'

// Licences absentes du champ `license` du paquet mais lues dans son texte (RND-PROP-143).
// Chaque entrée cite le fichier lu ; à revérifier à chaque changement de version.
const LICENSE_READ_FROM_TEXT = new Map([
  // node_modules/khroma/license + readme.md « MIT © Fabio Spampinato, Andrew Maney »
  ['khroma@2.1.0', 'MIT'],
])

function declaredLicense(entry) {
  const override = LICENSE_READ_FROM_TEXT.get(`${entry.name}@${entry.version}`)
  if (entry.license === UNKNOWN && override) return override
  return entry.license
}

function licenseAlternatives(expr) {
  // « (MPL-2.0 OR Apache-2.0) » ou « dep OR dep » : on peut choisir une alternative permissive.
  return expr.replace(/^[()\s]+|[()\s]+$/g, '').split(/\s+OR\s+/i).map((part) => part.trim())
}

function isAcceptable(expr, isDev) {
  if (!expr || expr === UNKNOWN) return false
  if (isDev) return true
  // Une expression « X AND Y » exige toutes ses composantes ; « X OR Y » en offre une seule.
  const choices = licenseAlternatives(expr)
  return choices.some((choice) => {
    const parts = choice.replace(/^[()\s]+|[()\s]+$/g, '').split(/\s+AND\s+/i).map((p) => p.trim())
    return parts.every((part) => PERMISSIVE.test(part) && !COPYLEFT.test(part))
  })
}

function spdxId(name, version) {
  const digest = createHash('sha256').update(`${name}@${version}`).digest('hex').slice(0, 16)
  return `SPDXRef-npm-${digest}`
}

const entries = Object.entries(lock.packages)
  .filter(([path]) => path !== '')
  .map(([path, meta]) => ({
    name: path.replace(/^.*node_modules\//, ''),
    version: meta.version ?? '0.0.0',
    license: meta.license ?? 'NOASSERTION',
    dev: Boolean(meta.dev),
    purl: `pkg:npm/${path.replace(/^.*node_modules\//, '').replace('@', '%40')}@${meta.version ?? '0.0.0'}`,
  }))
  .sort((a, b) => (a.name + a.version).localeCompare(b.name + b.version))

const packages = entries.map((entry) => ({
  name: entry.name,
  SPDXID: spdxId(entry.name, entry.version),
  versionInfo: entry.version,
  licenseDeclared: declaredLicense(entry),
  downloadLocation: 'NOASSERTION',
  filesAnalyzed: false,
  externalRefs: [
    { referenceCategory: 'PACKAGE-MANAGER', referenceType: 'purl', referenceLocator: entry.purl },
  ],
}))

const rootId = 'SPDXRef-Package-miracraft'
packages.unshift({
  name: pkg.name,
  SPDXID: rootId,
  versionInfo: pkg.version,
  licenseDeclared: 'NOASSERTION',
  downloadLocation: 'NOASSERTION',
  filesAnalyzed: false,
})

const epoch = Number.parseInt(process.env.SOURCE_DATE_EPOCH ?? '0', 10) || 0
const created = new Date(epoch * 1000).toISOString().replace('.000Z', 'Z')
const namespaceHash = createHash('sha256')
  .update(entries.map((e) => `${e.name}@${e.version}`).join('\n'))
  .digest('hex')
  .slice(0, 24)

const sbom = {
  spdxVersion: 'SPDX-2.3',
  dataLicense: 'CC0-1.0',
  SPDXID: 'SPDXRef-DOCUMENT',
  name: `${pkg.name}-${pkg.version}`,
  documentNamespace: `https://miracraft.dev/sbom/npm-${namespaceHash}`,
  creationInfo: { created, creators: ['Tool: miracraft-sbom'] },
  packages,
  relationships: [
    { spdxElementId: 'SPDXRef-DOCUMENT', relationshipType: 'DESCRIBES', relatedSpdxElement: rootId },
  ],
}

const counts = new Map()
const copyleft = []
const unknown = []
const disallowed = []
for (const entry of entries) {
  for (const license of declaredLicense(entry).split(/\s+OR\s+|\s+AND\s+|\//)) {
    counts.set(license, (counts.get(license) ?? 0) + 1)
  }
  const license = declaredLicense(entry)
  const flag = `${entry.name}@${entry.version} (${license})${entry.dev ? ' [dev]' : ''}`
  if (COPYLEFT.test(license)) {
    copyleft.push(flag)
    if (!entry.dev) disallowed.push(flag)
  }
  if (license === UNKNOWN) {
    unknown.push(flag)
    if (!entry.dev) disallowed.push(flag)
  } else if (!entry.dev && !isAcceptable(license, false)) {
    disallowed.push(flag)
  }
}

mkdirSync(new URL('artifacts/', root), { recursive: true })
writeFileSync(new URL('artifacts/sbom-npm.json', root), `${JSON.stringify(sbom, null, 2)}\n`)

console.log(`SBOM npm : ${entries.length} paquets → artifacts/sbom-npm.json`)
console.log(`Licences : ${[...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l, n]) => `${l} ${n}`).join(', ')}`)
if (copyleft.length > 0) {
  console.log(`Copyleft (MPL inclus) : ${copyleft.length} paquet(s) — ${copyleft.slice(0, 12).join(', ')}${copyleft.length > 12 ? ' …' : ''}`)
  if (copyleft.every((item) => item.endsWith('[dev]'))) console.log('Tous sont des dépendances de développement.')
} else {
  console.log('Aucune licence copyleft (MPL inclus) dans les dépendances npm.')
}
if (unknown.length > 0) console.warn(`Licence inconnue (NOASSERTION) : ${unknown.join(', ')}`)

if (disallowed.length > 0) {
  console.error(`Politique de licences violée (RND-PROP-139 : permissif strict en production) : ${disallowed.join(', ')}`)
  process.exitCode = 1
} else {
  console.log('Politique de licences respectée en production (permissif strict).')
}

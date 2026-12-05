#!/usr/bin/env node
// SBOM SPDX 2.3 des dépendances npm, déterministe : aucune horloge implicite,
// l'horodatage vient de SOURCE_DATE_EPOCH (1970 par défaut).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const root = new URL('..', import.meta.url)
const lock = JSON.parse(readFileSync(new URL('package-lock.json', root), 'utf8'))
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))

const COPYLEFT = /^(A?GPL|LGPL|SSPL|CC-BY-(NC|SA)|OSL|EPL)/i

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
    purl: `pkg:npm/${path.replace(/^.*node_modules\//, '').replace('@', '%40')}@${meta.version ?? '0.0.0'}`,
  }))
  .sort((a, b) => (a.name + a.version).localeCompare(b.name + b.version))

const packages = entries.map((entry) => ({
  name: entry.name,
  SPDXID: spdxId(entry.name, entry.version),
  versionInfo: entry.version,
  licenseDeclared: entry.license,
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
for (const entry of entries) {
  for (const license of entry.license.split(/\s+OR\s+|\s+AND\s+|\//)) {
    counts.set(license, (counts.get(license) ?? 0) + 1)
  }
  if (COPYLEFT.test(entry.license)) copyleft.push(`${entry.name}@${entry.version} (${entry.license})`)
}

mkdirSync(new URL('artifacts/', root), { recursive: true })
writeFileSync(new URL('artifacts/sbom-npm.json', root), `${JSON.stringify(sbom, null, 2)}\n`)

console.log(`SBOM npm : ${entries.length} paquets → artifacts/sbom-npm.json`)
console.log(`Licences : ${[...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l, n]) => `${l} ${n}`).join(', ')}`)
if (copyleft.length > 0) {
  console.warn(`À instruire (copyleft ou non commercial) : ${copyleft.join(', ')}`)
} else {
  console.log('Aucune licence copyleft détectée dans les dépendances npm.')
}

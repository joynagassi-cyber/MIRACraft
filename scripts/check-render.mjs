#!/usr/bin/env node
// Garde-fou du contrat Render : NODE_ENV=production fait omettre les
// devDependencies par npm ci, ce qui casse `tsc -b` et `vite build` (exit 127).
import { readFileSync } from 'node:fs'

const text = readFileSync(new URL('../render.yaml', import.meta.url), 'utf8')
const failures = []

const buildCommand = text.match(/^\s*buildCommand:\s*(.+)$/m)?.[1]?.trim() ?? ''
const startCommand = text.match(/^\s*startCommand:\s*(.+)$/m)?.[1]?.trim() ?? ''
const healthCheckPath = text.match(/^\s*healthCheckPath:\s*(.+)$/m)?.[1]?.trim() ?? ''
const nodeEnv = text.match(/key:\s*NODE_ENV\s*\n\s*value:\s*(\S+)/)?.[1] ?? ''
const nodeVersion = text.match(/key:\s*NODE_VERSION\s*\n\s*value:\s*(\S+)/)?.[1] ?? ''

if (!/npm ci/.test(buildCommand)) failures.push('buildCommand doit installer depuis le lockfile (npm ci)')
if (nodeEnv === 'production' && !/--include=dev|--production=false/.test(buildCommand)) {
  failures.push('NODE_ENV=production impose --include=dev dans buildCommand, sinon les devDependencies manquent au build')
}
if (!/npm run build/.test(buildCommand)) failures.push('buildCommand doit exécuter npm run build')
if (!startCommand) failures.push('startCommand manquant')
if (healthCheckPath !== '/healthz') failures.push('healthCheckPath doit être /healthz')
if (!nodeVersion) failures.push('NODE_VERSION doit être épinglé')

if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL ${failure}`)
  process.exit(1)
}
console.log(`PASS render.yaml (NODE_ENV=${nodeEnv || 'non défini'}, NODE_VERSION=${nodeVersion})`)

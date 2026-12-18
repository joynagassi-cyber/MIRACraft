import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import {
  GRAPHIC_CAPABILITIES,
  assessCapabilities,
  summarizeCapabilities,
} from '../studio/graphic-capability.ts'

export const STATE_PATH = 'docs/miracraft/integration/current-state.md'

export interface MeasuredCapabilities {
  proven: number
  total: number
  partial: number
  planned: number
}

export interface ParsedState {
  fields: Record<string, string>
  body: string
}

export function collectTestTitles(root: string): string[] {
  const titles: string[] = []
  const walk = (directory: string): void => {
    for (const entry of readdirSync(directory)) {
      const full = join(directory, entry)
      if (statSync(full).isDirectory()) {
        walk(full)
        continue
      }
      if (!entry.endsWith('.test.ts')) continue
      for (const match of readFileSync(full, 'utf8').matchAll(/^test\(\s*'([^']+)'/gmu)) {
        titles.push(match[1])
      }
    }
  }
  walk(join(root, 'src'))
  return titles
}

export function measureCapabilities(root: string): MeasuredCapabilities {
  const summary = summarizeCapabilities(assessCapabilities(GRAPHIC_CAPABILITIES, collectTestTitles(root)))
  return { proven: summary.proven, total: summary.total, partial: summary.partial, planned: summary.planned }
}

export function parseState(text: string): ParsedState {
  const match = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/u)
  if (!match) return { fields: {}, body: text }
  const fields: Record<string, string> = {}
  for (const line of match[1].split('\n')) {
    const separator = line.indexOf(':')
    if (separator === -1) continue
    fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim()
  }
  return { fields, body: match[2] }
}

function section(body: string, heading: string): string {
  const start = body.indexOf(`## ${heading}`)
  if (start === -1) return ''
  const rest = body.slice(start + heading.length + 3)
  const next = rest.indexOf('\n## ')
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

// L'état ne doit pas pouvoir mentir sur ce qui est prouvé : c'est la seule chose qu'un agent qui
// reprend le travail ne peut pas revérifier en dix secondes.
export function stateProblems(state: ParsedState, measured: MeasuredCapabilities): string[] {
  const problems: string[] = []
  const required = ['branche', 'pr', 'mis-a-jour', 'capacites-prouvees', 'capacites-total']
  for (const key of required) {
    if (!state.fields[key]) problems.push(`champ manquant dans l'en-tête : ${key}`)
  }
  const declaredProven = Number(state.fields['capacites-prouvees'])
  const declaredTotal = Number(state.fields['capacites-total'])
  if (declaredProven !== measured.proven || declaredTotal !== measured.total) {
    problems.push(
      `capacités déclarées ${state.fields['capacites-prouvees']}/${state.fields['capacites-total']}, mesurées ${measured.proven}/${measured.total}`,
    )
  }
  if (state.fields['mis-a-jour'] && Number.isNaN(Date.parse(state.fields['mis-a-jour']))) {
    problems.push(`mis-a-jour n'est pas une date : ${state.fields['mis-a-jour']}`)
  }
  if (!section(state.body, 'Prochaine unité')) problems.push('section « Prochaine unité » vide ou absente')
  if (!section(state.body, 'Preuve')) problems.push('section « Preuve » vide ou absente')
  return problems
}

export function readState(root: string): ParsedState {
  return parseState(readFileSync(join(root, STATE_PATH), 'utf8'))
}

export function checkState(root: string): string[] {
  return stateProblems(readState(root), measureCapabilities(root))
}

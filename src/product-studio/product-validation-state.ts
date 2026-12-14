import type { ProductProjectV1, ValidationRun } from './product-model.ts'
import { verificationStateOf, type VerificationState } from '../socle/verification.ts'

/**
 * PD-COR-02 — un run de validation est lié à une révision immuable (spec 23 §10).
 * Un run dont la révision diffère de la révision courante est **périmé** : il reste
 * affiché pour mémoire, mais ne vaut jamais validation de la révision courante.
 */
export function validationRunIsStale(project: Pick<ProductProjectV1, 'revision'>, run: ValidationRun | undefined | null): boolean {
  return Boolean(run) && run!.revision !== project.revision
}

/** Dernier run **de la révision courante**, ou `null` si aucun run ne porte sur elle. */
export function currentValidationRun(project: Pick<ProductProjectV1, 'revision' | 'validationRuns'>): ValidationRun | null {
  const run = project.validationRuns.at(-1)
  if (!run || run.revision !== project.revision) return null
  return run
}

export type ValidationSummary = {
  /** Le dernier run, même périmé (affichage historique). */
  latest: ValidationRun | null
  /** Le dernier run s'il porte sur la révision courante, sinon `null`. */
  current: ValidationRun | null
  stale: boolean
  /** Révision du run périmé, pour le libellé « Validation r1 périmée ». */
  staleRevision: number | null
  /** États à trois états (conforme / non conforme / non vérifié) comptés sur le run courant. */
  counts: Record<VerificationState, number>
}

export function summarizeValidation(project: Pick<ProductProjectV1, 'revision' | 'validationRuns'>): ValidationSummary {
  const latest = project.validationRuns.at(-1) ?? null
  const current = latest && latest.revision === project.revision ? latest : null
  const counts: Record<VerificationState, number> = { conform: 0, non_conform: 0, unverified: 0 }
  for (const check of current?.checks ?? []) counts[verificationStateOf(check.status)] += 1
  return {
    latest,
    current,
    stale: Boolean(latest) && latest!.revision !== project.revision,
    staleRevision: latest && latest.revision !== project.revision ? latest.revision : null,
    counts,
  }
}

/** Ligne de contrôle prête à afficher : le statut porte aussi son état à trois états. */
export type ValidationCheckRow = {
  id: string
  ruleId: string
  label: string
  category: string
  status: string
  tone: 'success' | 'danger' | 'warn' | 'neutral'
  verification: VerificationState
  message: string
}

export type ValidationPanel = {
  stale: boolean
  staleRevision: number | null
  run: {
    id: string
    revision: number
    status: string
    statusKey: string
    tone: 'success' | 'danger' | 'warn'
    checks: ValidationCheckRow[]
  } | null
  /** L'action « Lancer la validation » est mise en avant quand un run périmé existe ou qu'aucun run n'existe. */
  cta: { labelKey: 'runValidation'; primary: boolean }
  counts: Record<VerificationState, number>
}

const RUN_STATUS_KEYS: Record<string, string> = {
  passed: 'validationStatusPassed',
  passed_with_warnings: 'validationStatusWarnings',
  blocked: 'validationStatusBlocked',
  inconclusive: 'validationStatusInconclusive',
  partial: 'validationStatusPartial',
}

const CHECK_TONES: Record<string, ValidationCheckRow['tone']> = {
  pass: 'success',
  fail: 'danger',
  warning: 'warn',
  inconclusive: 'neutral',
  not_applicable: 'neutral',
  skipped: 'neutral',
  error: 'danger',
}

function runTone(status: string): 'success' | 'danger' | 'warn' {
  if (status === 'passed') return 'success'
  if (status === 'blocked') return 'danger'
  return 'warn'
}

/**
 * Modèle de rendu de la vue Validation (PD-COR-02) : testable sans DOM.
 * Un run périmé reste visible comme historique, n'est jamais présenté comme la validation
 * courante, et l'action « Lancer la validation » est mise en avant.
 */
export function validationPanel(project: Pick<ProductProjectV1, 'revision' | 'validationRuns'>): ValidationPanel {
  const summary = summarizeValidation(project)
  const latest = summary.latest
  return {
    stale: summary.stale,
    staleRevision: summary.staleRevision,
    run: latest
      ? {
          id: latest.id,
          revision: latest.revision,
          status: latest.status,
          statusKey: RUN_STATUS_KEYS[latest.status] ?? latest.status,
          tone: runTone(latest.status),
          checks: latest.checks.map((check) => ({
            id: check.id,
            ruleId: check.ruleId,
            label: check.label,
            category: check.category,
            status: check.status,
            tone: CHECK_TONES[check.status] ?? 'neutral',
            verification: verificationStateOf(check.status as Parameters<typeof verificationStateOf>[0]),
            message: check.message,
          })),
        }
      : null,
    cta: { labelKey: 'runValidation', primary: summary.stale || !latest },
    counts: summary.counts,
  }
}

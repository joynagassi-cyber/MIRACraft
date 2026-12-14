import { createElement as h, type ReactElement } from 'react'
import type { ProductProjectV1 } from './product-model.ts'
import { validationPanel, type ValidationCheckRow, type ValidationPanel } from './product-validation-state.ts'
import type { VerificationState } from '../socle/verification.ts'

type T = (key: string, vars?: Record<string, string | number>) => string

const VERIFICATION_KEY: Record<VerificationState, string> = {
  conform: 'verificationConform',
  non_conform: 'verificationNonConform',
  unverified: 'verificationUnverified',
}

const VERIFICATION_TONE: Record<VerificationState, string> = {
  conform: 'success',
  non_conform: 'danger',
  unverified: 'warn',
}

const CHECK_TONE_KEY: Record<ValidationCheckRow['tone'], string> = {
  success: 'success',
  danger: 'danger',
  warn: 'warn',
  neutral: 'neutral',
}

function badge(tone: string, text: string, key?: string) {
  return h('span', { key, className: `pd-badge is-${tone}` }, text)
}

function checkRow(check: ValidationCheckRow, t: T) {
  return h('div', { key: check.id, className: `pd-check-row is-${check.status}`, 'data-verification': check.verification },
    // Un statut n'est jamais présenté comme « conforme » s'il n'est pas `pass` (spec 23 QAV-005).
    badge(CHECK_TONE_KEY[check.tone], `${check.status} · ${t(VERIFICATION_KEY[check.verification])}`),
    h('div', null,
      h('strong', null, check.label),
      h('p', null, check.message),
      h('small', null, `${check.ruleId} · ${check.category}`),
    ),
  )
}

function verificationCounts(counts: Record<VerificationState, number>, t: T) {
  return h('div', { className: 'pd-chip-row', 'data-verification': 'three-states' },
    (Object.keys(VERIFICATION_TONE) as VerificationState[]).map((state) => badge(VERIFICATION_TONE[state], `${t(VERIFICATION_KEY[state])} · ${counts[state]}`, state)),
  )
}

/**
 * Rendu pur de la vue Validation (PD-COR-02) : sans JSX pour être importable par
 * `node --test` et vérifiable par `renderToStaticMarkup`. `productRevision` est la
 * révision courante du projet ; un run d'une autre révision est marqué périmé.
 */
export function ValidationPanelView({ panel, t, productRevision, onRun }: {
  panel: ValidationPanel
  t: T
  productRevision: number
  onRun: () => void
}): ReactElement {
  const action = panel.cta.primary
    ? h('div', { className: 'pd-meta-row' },
        badge('warn', t('validationStatusStale')),
        h('button', { type: 'button', className: 'mc-button mc-button--action pd-run-validation', 'data-primary': 'true', onClick: onRun }, t(panel.cta.labelKey)),
      )
    : h('button', { type: 'button', className: 'mc-button mc-button--action', onClick: onRun }, t(panel.cta.labelKey))

  const body = panel.run
    ? h('div', { className: 'pd-stack', 'data-run-revision': panel.run.revision, 'data-stale': panel.stale ? 'true' : 'false' },
        h('div', { className: 'pd-meta-row' },
          panel.stale ? badge('warn', t('validationStatusStale')) : null,
          badge(panel.run.tone, t(panel.run.statusKey)),
          h('span', null, t('validationRun', { revision: panel.run.revision })),
          panel.stale ? h('span', { className: 'pd-hint' }, t('validationStaleHint', { revision: productRevision })) : null,
        ),
        panel.stale
          ? h('p', { className: 'pd-hint', role: 'status' }, t('validationStaleOnly'))
          : verificationCounts(panel.counts, t),
        h('div', { className: 'pd-check-list' }, panel.run.checks.map((check) => checkRow(check, t))),
      )
    : h('p', { className: 'pd-empty' }, t('noValidation'))

  return h('div', { className: 'pd-view', 'data-stale-run': panel.stale ? String(panel.staleRevision ?? '') : undefined },
    h('section', { className: 'pd-section' },
      h('div', { className: 'pd-section-heading' }, h('h2', null, t('validation')), action),
      h('p', { className: 'pd-hint' }, t('validationNotPass')),
      body,
    ),
  )
}

/** Élément prêt à rendre pour `renderToStaticMarkup` (tests de rendu PD-COR-02). */
export function validationPanelElement(project: ProductProjectV1, t: T, onRun: () => void): ReactElement {
  return h(ValidationPanelView, { panel: validationPanel(project), t, productRevision: project.revision, onRun })
}

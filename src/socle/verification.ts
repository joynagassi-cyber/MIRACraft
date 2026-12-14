/**
 * Politique de vérification à trois états (RND-PROP-152, RND-PL-06) :
 * **conforme** / **non conforme** / **non vérifié**. C'est une règle de représentation :
 * un contrôle non exécuté n'est jamais présenté comme passé (spec 23 `QAV-005`).
 * Aucun validateur PDF/X n'est intégré (RND-PROP-154) ; le passage de « non vérifié » à
 * « vérifié » exige une preuve tierce `verifiedWith` (RND-PROP-155).
 */
export type VerificationState = 'conform' | 'non_conform' | 'unverified';

/** Statuts de contrôle de la spec 23 §9.2, tels que le schéma les accepte. */
export type CheckStatus = 'pass' | 'fail' | 'warning' | 'inconclusive' | 'not_applicable' | 'skipped' | 'error';

/**
 * Traduction d'un statut de contrôle en état de vérification à trois états.
 * `inconclusive`, `skipped`, `error` et `not_applicable` restent **non vérifiés**.
 */
export function verificationStateOf(status: CheckStatus): VerificationState {
  if (status === 'pass') return 'conform';
  if (status === 'fail' || status === 'warning') return 'non_conform';
  return 'unverified';
}

/** Preuve tierce d'un export validé par un outil externe (RND-PROP-155). */
export type VerifiedWith = {
  tool: string;
  version: string;
  date: string;
  author: string;
  sha256: string;
};

export function isVerifiedWithProof(value: unknown): value is VerifiedWith {
  if (!value || typeof value !== 'object') return false;
  const proof = value as Record<string, unknown>;
  return ['tool', 'version', 'date', 'author'].every((key) => typeof proof[key] === 'string' && (proof[key] as string).trim().length > 0)
    && typeof proof.sha256 === 'string' && /^[0-9a-f]{64}$/.test(proof.sha256);
}

/** Rapport de vérification minimal d'un export, à trois états. */
export type VerificationReport = {
  id: string;
  target: string;
  targetSha256: string;
  createdAt: string;
  checks: Array<{
    ruleId: string;
    label: string;
    status: CheckStatus;
    state: VerificationState;
    message: string;
  }>;
  verifiedWith: VerifiedWith | null;
  /** Vrai uniquement si toutes les vérifications applicables sont conformes et la preuve est valide. */
  conform: boolean;
};

export function buildVerificationReport(input: {
  id: string;
  target: string;
  targetSha256: string;
  createdAt: string;
  checks: Array<{ ruleId: string; label: string; status: CheckStatus; message: string }>;
  verifiedWith?: VerifiedWith | null;
}): VerificationReport {
  const checks = input.checks.map((check) => ({ ...check, state: verificationStateOf(check.status) }));
  const verifiedWith = input.verifiedWith && isVerifiedWithProof(input.verifiedWith) ? input.verifiedWith : null;
  const allConform = checks.length > 0 && checks.every((check) => check.state === 'conform');
  return {
    id: input.id,
    target: input.target,
    targetSha256: input.targetSha256,
    createdAt: input.createdAt,
    checks,
    verifiedWith,
    // Sans preuve tierce, un export reste « non vérifié » : le rapport ne peut pas affirmer
    // une conformité qu'aucun validateur externe n'a constatée (RND-GB-13-C01).
    conform: allConform && verifiedWith !== null && verifiedWith.sha256 === input.targetSha256,
  };
}

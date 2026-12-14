import { z } from 'zod';
import { sha256Hex } from '../engines/container.ts';
import { canonicalJson } from '../workspace/revision-store.ts';
import type { BrandDocument, GraphicDocument } from '../workspace/model.ts';
import type { KeyValueStorage } from '../workspace/asset-store.ts';

const id = z.string().min(1).max(120);
const sha256 = z.string().regex(/^[0-9a-f]{64}$/);

export const BrandTokenSchema = z.object({
  id,
  name: z.string().min(1).max(120),
  type: z.enum(['color', 'typography', 'spacing', 'radius', 'border', 'effect']),
  value: z.string().min(1).max(400),
  role: z.string().max(160).optional(),
  description: z.string().max(400).optional(),
});

export const BrandAssetSchema = z.object({
  id,
  type: z.enum(['logo', 'wordmark', 'icon', 'image']),
  sha256,
  mimeType: z.string().max(120).optional(),
  variants: z.array(z.string().max(120)).optional(),
  license: z.string().max(160).optional(),
});

export const BrandRuleSchema = z.object({
  id,
  scope: z.enum(['color', 'typography', 'logo', 'layout', 'usage']),
  statement: z.string().min(1).max(600),
  severity: z.enum(['info', 'warning', 'error']),
});

export const BrandGuidelineSchema = z.object({
  id,
  title: z.string().min(1).max(160),
  body: z.string().max(4000),
});

export const BrandResourceVersionSchema = z.object({
  resourceId: id,
  version: z.string().min(1).max(40),
  sha256,
});

const releaseSnapshotSchema = z.object({
  tokens: z.array(BrandTokenSchema),
  assets: z.array(BrandAssetSchema),
  rules: z.array(BrandRuleSchema),
});

export const BrandReleaseSchema = z.object({
  id,
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  label: z.string().min(1).max(160),
  createdAt: z.string().datetime(),
  immutable: z.literal(true),
  manifestSha256: sha256,
  resourceVersions: z.array(BrandResourceVersionSchema),
  tokenIds: z.array(id),
  assetIds: z.array(id),
  ruleIds: z.array(id),
  snapshot: releaseSnapshotSchema,
});

function uniqueIds(values: string[]): boolean {
  return new Set(values).size === values.length;
}

export const BrandSystemV1Schema = z.object({
  schema: z.literal('miracraft.brand/1'),
  id,
  name: z.string().min(1).max(160),
  revision: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  brief: z.string().max(4000),
  currentReleaseId: id,
  tokens: z.array(BrandTokenSchema).min(1),
  assets: z.array(BrandAssetSchema),
  rules: z.array(BrandRuleSchema),
  guidelines: z.array(BrandGuidelineSchema),
  releases: z.array(BrandReleaseSchema).min(1),
}).superRefine((value, context) => {
  const issue = (message: string, path: (string | number)[] = []) => context.addIssue({ code: z.ZodIssueCode.custom, message, path });
  if (!value.releases.some((release) => release.id === value.currentReleaseId)) {
    issue(`release courante inconnue : ${value.currentReleaseId}`, ['currentReleaseId']);
  }
  if (!uniqueIds(value.releases.map((release) => release.id))) issue('identifiants de release dupliqués', ['releases']);
  if (!uniqueIds(value.tokens.map((token) => token.id))) issue('identifiants de token dupliqués', ['tokens']);
  if (!uniqueIds(value.assets.map((asset) => asset.id))) issue('identifiants d’asset dupliqués', ['assets']);
  if (!uniqueIds(value.rules.map((rule) => rule.id))) issue('identifiants de règle dupliqués', ['rules']);
  for (const [index, release] of value.releases.entries()) {
    const path = ['releases', index];
    if (!uniqueIds(release.snapshot.tokens.map((token) => token.id))) issue('snapshot de tokens dupliqué', [...path, 'snapshot', 'tokens']);
    if (!uniqueIds(release.snapshot.assets.map((asset) => asset.id))) issue('snapshot d’assets dupliqué', [...path, 'snapshot', 'assets']);
    if (!uniqueIds(release.snapshot.rules.map((rule) => rule.id))) issue('snapshot de règles dupliqué', [...path, 'snapshot', 'rules']);
    const tokenIds = new Set(release.snapshot.tokens.map((token) => token.id));
    const assetIds = new Set(release.snapshot.assets.map((asset) => asset.id));
    const ruleIds = new Set(release.snapshot.rules.map((rule) => rule.id));
    if (!release.tokenIds.every((id) => tokenIds.has(id)) || release.tokenIds.length !== tokenIds.size) issue('tokenIds ne correspond pas au snapshot', [...path, 'tokenIds']);
    if (!release.assetIds.every((id) => assetIds.has(id)) || release.assetIds.length !== assetIds.size) issue('assetIds ne correspond pas au snapshot', [...path, 'assetIds']);
    if (!release.ruleIds.every((id) => ruleIds.has(id)) || release.ruleIds.length !== ruleIds.size) issue('ruleIds ne correspond pas au snapshot', [...path, 'ruleIds']);
    const versioned = new Set(release.resourceVersions.map((resource) => resource.resourceId));
    for (const resourceId of [...release.tokenIds, ...release.assetIds, ...release.ruleIds]) {
      if (!versioned.has(resourceId)) issue(`ressource non versionnée dans la release : ${resourceId}`, [...path, 'resourceVersions']);
    }
  }
});

export type BrandToken = z.infer<typeof BrandTokenSchema>;
export type BrandAsset = z.infer<typeof BrandAssetSchema>;
export type BrandRule = z.infer<typeof BrandRuleSchema>;
export type BrandGuideline = z.infer<typeof BrandGuidelineSchema>;
export type BrandResourceVersion = z.infer<typeof BrandResourceVersionSchema>;
export type BrandRelease = z.infer<typeof BrandReleaseSchema>;
export type BrandSystemV1 = z.infer<typeof BrandSystemV1Schema>;

export type BrandSystemErrorCode =
  | 'INVALID'
  | 'DUPLICATE_RELEASE'
  | 'UNKNOWN_RELEASE'
  | 'IMMUTABLE_RELEASE'
  | 'CORRUPT_STORAGE';

export class BrandSystemError extends Error {
  readonly code: BrandSystemErrorCode;

  constructor(code: BrandSystemErrorCode, message: string) {
    super(message);
    this.name = 'BrandSystemError';
    this.code = code;
  }
}

type ReleaseManifest = Omit<BrandRelease, 'manifestSha256'>;

export function releaseManifest(release: ReleaseManifest): string {
  return canonicalJson(release);
}

export function releaseHash(release: ReleaseManifest): string {
  return sha256Hex(new TextEncoder().encode(releaseManifest(release)));
}

export function verifyBrandRelease(release: BrandRelease): boolean {
  const { manifestSha256, ...manifest } = release;
  return releaseHash(manifest) === manifestSha256;
}

function slug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'token';
}

function resourceHash(value: unknown): string {
  return sha256Hex(new TextEncoder().encode(canonicalJson(value)));
}

function nextVersion(previous: string | undefined): string {
  if (!previous) return '1.0.0';
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(previous);
  if (!match) return '1.0.0';
  if (match[1] === '0') return '1.0.0';
  return `${match[1]}.${Number(match[2]) + 1}.0`;
}

function createRelease(
  system: Pick<BrandSystemV1, 'id' | 'revision' | 'tokens' | 'assets' | 'rules'>,
  input: { label: string; version?: string; releaseId?: string; createdAt?: string },
): BrandRelease {
  const version = input.version ?? nextVersion('0.0.0');
  const releaseId = input.releaseId ?? `brand-release-${version}-${system.revision + 1}`;
  const createdAt = input.createdAt ?? new Date().toISOString();
  const snapshot = {
    tokens: structuredClone(system.tokens),
    assets: structuredClone(system.assets),
    rules: structuredClone(system.rules),
  };
  const resourceVersions: BrandResourceVersion[] = [
    ...snapshot.tokens.map((token) => ({ resourceId: token.id, version, sha256: resourceHash(token) })),
    ...snapshot.assets.map((asset) => ({ resourceId: asset.id, version, sha256: resourceHash(asset) })),
    ...snapshot.rules.map((rule) => ({ resourceId: rule.id, version, sha256: resourceHash(rule) })),
  ];
  const manifest: ReleaseManifest = {
    id: releaseId,
    version,
    label: input.label,
    createdAt,
    immutable: true,
    resourceVersions,
    tokenIds: snapshot.tokens.map((token) => token.id),
    assetIds: snapshot.assets.map((asset) => asset.id),
    ruleIds: snapshot.rules.map((rule) => rule.id),
    snapshot,
  };
  return { ...manifest, manifestSha256: releaseHash(manifest) };
}

export function createBrandSystemFromLegacy(
  projectId: string,
  brand: BrandDocument,
  options: { now?: string; releaseId?: string } = {},
): BrandSystemV1 {
  const now = options.now ?? new Date().toISOString();
  const palette = brand.palette.length ? brand.palette : [{ name: 'Accent', value: '#ED6848', role: 'Accent principal' }];
  const tokens: BrandToken[] = palette.map((color, index) => ({
    id: index === 0 ? 'color.primary' : `color.${slug(color.name)}`,
    name: color.name,
    type: 'color',
    value: color.value,
    role: color.role,
  }));
  for (const [index, font] of brand.typography.entries()) {
    tokens.push({
      id: index === 0 ? 'font.display' : `font.${slug(font.name)}`,
      name: font.name,
      type: 'typography',
      value: font.name,
      role: font.role,
    });
  }
  const rules: BrandRule[] = [{
    id: 'rule-contrast',
    scope: 'color',
    statement: 'Conserver un contraste lisible entre le texte et son fond.',
    severity: 'warning',
  }];
  const release = createRelease(
    { id: `brand-${projectId}`, revision: 0, tokens, assets: [], rules },
    {
      label: brand.releaseLabel || 'Release initiale',
      version: '0.1.0',
      releaseId: options.releaseId ?? (brand.releaseId || `brand-${projectId}-release-0`),
      createdAt: now,
    },
  );
  return BrandSystemV1Schema.parse({
    schema: 'miracraft.brand/1',
    id: `brand-${projectId}`,
    name: brand.brief ? 'Marque du projet' : 'Marque de démonstration',
    revision: 1,
    createdAt: now,
    updatedAt: now,
    brief: brand.brief,
    currentReleaseId: release.id,
    tokens,
    assets: [],
    rules,
    guidelines: [],
    releases: [release],
  });
}

export function publishBrandRelease(
  system: BrandSystemV1,
  input: { label: string; version?: string; releaseId?: string; createdAt?: string },
): { system: BrandSystemV1; release: BrandRelease } {
  const parsed = BrandSystemV1Schema.safeParse(system);
  if (!parsed.success) throw new BrandSystemError('INVALID', parsed.error.issues.map((issue) => issue.message).join(' ; '));
  if (system.releases.some((release) => !verifyBrandRelease(release))) {
    throw new BrandSystemError('INVALID', 'une release existante ne vérifie pas son empreinte');
  }
  const latest = system.releases.at(-1);
  const version = input.version ?? nextVersion(latest?.version);
  const releaseId = input.releaseId ?? `brand-release-${version}-${system.revision + 1}`;
  if (system.releases.some((release) => release.id === releaseId)) {
    throw new BrandSystemError('DUPLICATE_RELEASE', `release ${releaseId} déjà publiée`);
  }
  const release = createRelease(system, { ...input, version, releaseId });
  const next = BrandSystemV1Schema.parse({
    ...system,
    revision: system.revision + 1,
    updatedAt: input.createdAt ?? new Date().toISOString(),
    currentReleaseId: release.id,
    releases: [...system.releases, release],
  });
  return { system: next, release };
}

export function updateBrandDraft(
  system: BrandSystemV1,
  changes: { name?: string; brief?: string; tokens?: BrandToken[]; rules?: BrandRule[] },
): BrandSystemV1 {
  const parsed = BrandSystemV1Schema.safeParse({
    ...system,
    ...changes,
    revision: system.revision + 1,
    updatedAt: new Date().toISOString(),
  });
  if (!parsed.success) throw new BrandSystemError('INVALID', parsed.error.issues.map((issue) => issue.message).join(' ; '));
  return parsed.data;
}

export function findRelease(system: BrandSystemV1, releaseId: string | undefined): BrandRelease {
  const release = system.releases.find((item) => item.id === (releaseId ?? system.currentReleaseId));
  if (!release) throw new BrandSystemError('UNKNOWN_RELEASE', `release inconnue : ${releaseId ?? 'courante'}`);
  return release;
}

export function resolveBrandToken(system: BrandSystemV1, releaseId: string | undefined, tokenId: string): string | undefined {
  const release = findRelease(system, releaseId);
  return release.snapshot.tokens.find((token) => token.id === tokenId)?.value;
}

export function resolveGraphicObjectForRelease(
  object: GraphicDocument['pages'][number]['objects'][number],
  system: BrandSystemV1 | null,
  releaseId: string | undefined,
) {
  if (!system) return object;
  const release = system.releases.find((item) => item.id === (releaseId ?? system.currentReleaseId));
  // Une release inconnue ne doit jamais retomber silencieusement sur la plus
  // récente : cela romprait l'épinglage et modifierait un document ancien.
  if (!release) return object;
  const fill = object.fillToken ? release.snapshot.tokens.find((token) => token.id === object.fillToken)?.value : undefined;
  const stroke = object.strokeToken ? release.snapshot.tokens.find((token) => token.id === object.strokeToken)?.value : undefined;
  const font = object.fontToken
    ? release.snapshot.tokens.find((token) => token.id === object.fontToken && token.type === 'typography')?.value
    : undefined;
  return {
    ...object,
    ...(fill ? { fill } : {}),
    ...(stroke ? { stroke } : {}),
    ...(font ? { fontFamily: font } : {}),
  };
}

export function applyReleaseToPage(
  page: GraphicDocument['pages'][number],
  system: BrandSystemV1,
  releaseId: string,
): GraphicDocument['pages'][number] {
  const release = findRelease(system, releaseId);
  return {
    ...page,
    releaseId: release.id,
    brandRef: { brandSystemId: system.id, brandReleaseId: release.id, mode: 'pinned' },
  };
}

export function applyReleaseToDocument(
  document: GraphicDocument,
  system: BrandSystemV1,
  releaseId: string,
): GraphicDocument {
  findRelease(system, releaseId);
  return {
    ...document,
    revision: document.revision + 1,
    updatedAt: new Date().toISOString(),
    pages: document.pages.map((page) => applyReleaseToPage(page, system, releaseId)),
  };
}

export type BrandImpact = {
  fromReleaseId: string;
  toReleaseId: string;
  added: BrandToken[];
  removed: BrandToken[];
  changed: Array<{ before: BrandToken; after: BrandToken }>;
};

export function brandReleaseImpact(system: BrandSystemV1, fromReleaseId: string, toReleaseId: string): BrandImpact {
  const from = findRelease(system, fromReleaseId);
  const to = findRelease(system, toReleaseId);
  const before = new Map(from.snapshot.tokens.map((token) => [token.id, token]));
  const after = new Map(to.snapshot.tokens.map((token) => [token.id, token]));
  const added = [...after.values()].filter((token) => !before.has(token.id));
  const removed = [...before.values()].filter((token) => !after.has(token.id));
  const changed = [...after.values()]
    .filter((token) => before.has(token.id))
    .map((token) => ({ before: before.get(token.id)!, after: token }))
    .filter(({ before: oldToken, after: newToken }) => oldToken.value !== newToken.value || oldToken.name !== newToken.name);
  return { fromReleaseId: from.id, toReleaseId: to.id, added, removed, changed };
}

export class BrandSystemStore {
  private readonly storage: KeyValueStorage;

  constructor(storage: KeyValueStorage) {
    this.storage = storage;
  }

  private key(projectId: string): string {
    return `brand-system/${encodeURIComponent(projectId)}`;
  }

  async load(projectId: string): Promise<BrandSystemV1 | null> {
    const raw = await this.storage.get(this.key(projectId));
    if (raw === null) return null;
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      throw new BrandSystemError('CORRUPT_STORAGE', `brand system illisible pour ${projectId}`);
    }
    const parsed = BrandSystemV1Schema.safeParse(value);
    if (!parsed.success) throw new BrandSystemError('CORRUPT_STORAGE', parsed.error.issues.map((issue) => issue.message).join(' ; '));
    if (!parsed.data.releases.every(verifyBrandRelease)) {
      throw new BrandSystemError('CORRUPT_STORAGE', 'une release ne vérifie pas son empreinte');
    }
    return parsed.data;
  }

  async saveDraft(system: BrandSystemV1): Promise<void> {
    if (!system.releases.every(verifyBrandRelease)) {
      throw new BrandSystemError('INVALID', 'une release ne vérifie pas son empreinte');
    }
    // `load` propage CORRUPT_STORAGE : un enregistrement illisible ne doit
    // jamais être remplacé silencieusement par un brouillon neuf.
    const direct = await this.load(projectIdFromSystemId(system.id));
    const existing = direct ?? await this.loadForProject(system.id);
    if (existing) {
      const known = new Map(existing.releases.map((release) => [release.id, release.manifestSha256]));
      const rewritten = system.releases.some((release) => known.has(release.id) && known.get(release.id) !== release.manifestSha256);
      const removed = existing.releases.some((release) => !system.releases.some((candidate) => candidate.id === release.id));
      if (rewritten || removed) {
        throw new BrandSystemError('IMMUTABLE_RELEASE', 'les releases existantes ne peuvent pas être réécrites');
      }
    }
    await this.write(system);
  }

  async publish(
    projectId: string,
    input: { label: string; version?: string; releaseId?: string; createdAt?: string },
  ): Promise<{ system: BrandSystemV1; release: BrandRelease }> {
    const system = await this.load(projectId);
    if (!system) throw new BrandSystemError('UNKNOWN_RELEASE', `aucun brand system pour ${projectId}`);
    const result = publishBrandRelease(system, input);
    await this.write(result.system);
    return result;
  }

  private async loadForProject(systemId: string): Promise<BrandSystemV1 | null> {
    const keys = await this.storage.keys();
    for (const key of keys) {
      if (!key.startsWith('brand-system/')) continue;
      const raw = await this.storage.get(key);
      if (!raw) continue;
      try {
        const parsed = BrandSystemV1Schema.safeParse(JSON.parse(raw));
        if (parsed.success && parsed.data.id === systemId && parsed.data.releases.every(verifyBrandRelease)) return parsed.data;
      } catch {
        continue;
      }
    }
    return null;
  }

  private async write(system: BrandSystemV1): Promise<void> {
    const parsed = BrandSystemV1Schema.safeParse(system);
    if (!parsed.success) throw new BrandSystemError('INVALID', parsed.error.issues.map((issue) => issue.message).join(' ; '));
    await this.storage.set(this.key(projectIdFromSystemId(parsed.data.id)), JSON.stringify(parsed.data));
  }
}

function projectIdFromSystemId(systemId: string): string {
  return systemId.startsWith('brand-') ? systemId.slice('brand-'.length) : systemId;
}

import type { BrandDocument } from '../workspace/model.ts';
import {
  BrandSystemV1Schema,
  createBrandSystemFromLegacy,
  publishBrandRelease,
  updateBrandDraft,
  type BrandRule,
  type BrandSystemV1,
  type BrandToken,
} from './brand-system.ts';

export type BrandIntent = {
  name: string;
  brief: string;
  keywords: string[];
  palette: Array<{ name: string; value: string; role: string }>;
  typography: Array<{ name: string; role: string }>;
  rules: BrandRule[];
};

type Palette = BrandIntent['palette'];

const PALETTES: Record<string, Palette> = {
  nature: [
    { name: 'Forêt', value: '#2F6B4F', role: 'Couleur principale' },
    { name: 'Sauge', value: '#7BAE7F', role: 'Couleur secondaire' },
    { name: 'Argile', value: '#D9C7A3', role: 'Neutre chaud' },
    { name: 'Crème', value: '#F4EBDD', role: 'Fond' },
    { name: 'Encre', value: '#1F2A24', role: 'Texte' },
  ],
  warm: [
    { name: 'Terracotta', value: '#B45309', role: 'Couleur principale' },
    { name: 'Orange', value: '#EA580C', role: 'Accent' },
    { name: 'Ambre', value: '#F59E0B', role: 'Accent secondaire' },
    { name: 'Crème', value: '#FEF3C7', role: 'Fond' },
    { name: 'Cacao', value: '#3F2A1D', role: 'Texte' },
  ],
  tech: [
    { name: 'Bleu', value: '#2563EB', role: 'Couleur principale' },
    { name: 'Violet', value: '#7C3AED', role: 'Accent' },
    { name: 'Cyan', value: '#06B6D4', role: 'Accent secondaire' },
    { name: 'Brume', value: '#E0F2FE', role: 'Fond' },
    { name: 'Nuit', value: '#0F172A', role: 'Texte' },
  ],
  elegant: [
    { name: 'Noir', value: '#111111', role: 'Couleur principale' },
    { name: 'Or', value: '#C6A15B', role: 'Accent' },
    { name: 'Ivoire', value: '#F5F1E8', role: 'Fond' },
    { name: 'Taupe', value: '#6B7280', role: 'Neutre' },
    { name: 'Blanc', value: '#FFFFFF', role: 'Contraste' },
  ],
  health: [
    { name: 'Teal', value: '#0F766E', role: 'Couleur principale' },
    { name: 'Menthe', value: '#5EEAD4', role: 'Accent' },
    { name: 'Brume', value: '#F0FDFA', role: 'Fond' },
    { name: 'Sauge profonde', value: '#134E4A', role: 'Texte' },
    { name: 'Blanc', value: '#FFFFFF', role: 'Contraste' },
  ],
  modern: [
    { name: 'Corail', value: '#ED6848', role: 'Couleur principale' },
    { name: 'Indigo', value: '#6366F1', role: 'Accent' },
    { name: 'Brume', value: '#F9FAFB', role: 'Fond' },
    { name: 'Encre', value: '#1F2937', role: 'Texte' },
    { name: 'Blanc', value: '#FFFFFF', role: 'Contraste' },
  ],
};

function titleCase(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(^|[\s-])(\p{L})/gu, (_, prefix: string, letter: string) => `${prefix}${letter.toLocaleUpperCase('fr')}`);
}

function stripTrailingClause(value: string): string {
  return value
    .replace(/\s+(?:destinée?|pour|qui|avec|et|afin|dans|sur)\b.*$/iu, '')
    .replace(/^[ld]['’]\s*/iu, '')
    .replace(/^(?:la|le|les|une?|des)\s+/iu, '')
    .trim();
}

export function extractBrandName(request: string): string {
  const quoted = request.match(/[«"]([^»"]{2,80})[»"]/u);
  if (quoted) return titleCase(stripTrailingClause(quoted[1]));
  const named = request.match(/(?:appelée?|nommée?)\s+([^.,;:]{2,80})/iu);
  if (named) return titleCase(stripTrailingClause(named[1]));
  const brand = request.match(/(?:marque|entreprise|société|projet|startup)\s+(?:de\s+|d['’])?([^.,;:]{2,80})/iu);
  if (brand) {
    const candidate = stripTrailingClause(brand[1]);
    if (candidate) return titleCase(candidate);
  }
  return 'Nouvelle marque';
}

function paletteKey(request: string): keyof typeof PALETTES {
  const text = request.toLocaleLowerCase('fr');
  if (/nature|bio|durable|éco|eco|plante|forêt|foret|végétal|vegetal|jardin/iu.test(text)) return 'nature';
  if (/chaleureu|artisanal|café|cafe|boulanger|restaurant|épicerie|epicerie|terroir/iu.test(text)) return 'warm';
  if (/tech|numérique|numerique|digital|innovation|futur|logiciel|application/iu.test(text)) return 'tech';
  if (/luxe|élégant|elegant|premium|haut de gamme|joaillerie|mode/iu.test(text)) return 'elegant';
  if (/santé|sante|bien-être|bien etre|médical|medical|soin|thérapie|therapie/iu.test(text)) return 'health';
  return 'modern';
}

function typographyFor(request: string): BrandIntent['typography'] {
  const text = request.toLocaleLowerCase('fr');
  if (/serif|élégant|elegant|tradition|artisanal|luxe|premium|éditorial|editorial/iu.test(text)) {
    return [{ name: 'Source Serif 4', role: 'Titres' }, { name: 'Inter', role: 'Texte courant' }];
  }
  if (/nature|organique|végétal|vegetal|artisanal/iu.test(text)) {
    return [{ name: 'Fraunces', role: 'Titres' }, { name: 'Inter', role: 'Texte courant' }];
  }
  return [{ name: 'Inter', role: 'Titres' }, { name: 'Inter', role: 'Texte courant' }];
}

export function analyzeBrandIntent(request: string): BrandIntent {
  const brief = request.trim();
  const key = paletteKey(brief);
  const palette = PALETTES[key];
  const typography = typographyFor(brief);
  const name = extractBrandName(brief);
  const keywords = [
    ...(/(nature|bio|durable|éco|eco)/iu.test(brief) ? ['nature'] : []),
    ...(/(moderne|contemporain|actuel)/iu.test(brief) ? ['moderne'] : []),
    ...(/(accessible|simple|clair)/iu.test(brief) ? ['accessible'] : []),
    ...(/(chaleureu|artisanal)/iu.test(brief) ? ['chaleureux'] : []),
  ];
  return {
    name,
    brief: brief.slice(0, 4000),
    keywords,
    palette,
    typography,
    rules: [
      { id: 'rule-contrast', scope: 'color', statement: 'Conserver un contraste lisible entre le texte et son fond.', severity: 'warning' },
      { id: 'rule-clear-space', scope: 'logo', statement: 'Préserver un espace libre autour de la marque.', severity: 'info' },
    ],
  };
}

function slugToken(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'token';
}

function tokensFor(intent: BrandIntent): BrandToken[] {
  return [
    ...intent.palette.map((color, index) => ({
      id: index === 0 ? 'color.primary' : `color.${slugToken(color.name)}`,
      name: color.name,
      type: 'color' as const,
      value: color.value,
      role: color.role,
    })),
    ...intent.typography.map((font, index) => ({
      id: index === 0 ? 'font.display' : `font.${slugToken(font.name)}`,
      name: font.name,
      type: 'typography' as const,
      value: font.name,
      role: font.role,
    })),
  ];
}

function legacyFromIntent(projectId: string, intent: BrandIntent): BrandDocument {
  return {
    brief: intent.brief,
    directions: intent.keywords,
    palette: intent.palette,
    typography: intent.typography,
    releaseId: `brand-${projectId}-release-0`,
    releaseLabel: 'Identité initiale',
  };
}

export function createBrandSystemFromIntent(projectId: string, request: string, now = new Date().toISOString()): BrandSystemV1 {
  const intent = analyzeBrandIntent(request);
  const base = createBrandSystemFromLegacy(projectId, legacyFromIntent(projectId, intent), {
    now,
    releaseId: `brand-${projectId}-release-0`,
  });
  return BrandSystemV1Schema.parse({
    ...base,
    name: intent.name,
    brief: intent.brief,
    tokens: tokensFor(intent),
    rules: intent.rules,
    guidelines: [{
      id: 'guideline-voice',
      title: 'Voix de marque',
      body: `Identité proposée à partir de l’intention : ${intent.brief.slice(0, 600)}`,
    }],
  });
}

export type BrandIntentApplication = {
  system: BrandSystemV1;
  created: boolean;
  summary: string;
};

export function applyBrandIntent(
  current: BrandSystemV1 | null,
  projectId: string,
  request: string,
  now = new Date().toISOString(),
): BrandIntentApplication {
  const intent = analyzeBrandIntent(request);
  if (!current) {
    return {
      system: createBrandSystemFromIntent(projectId, request, now),
      created: true,
      summary: `Identité « ${intent.name} » proposée · ${intent.palette.length} couleurs · ${intent.typography.length} typographies`,
    };
  }
  const updated = updateBrandDraft(current, {
    name: intent.name,
    brief: intent.brief,
    tokens: tokensFor(intent),
    rules: intent.rules,
  });
  const published = publishBrandRelease(updated, {
    label: `Identité ${intent.name}`,
    createdAt: now,
  });
  return {
    system: published.system,
    created: false,
    summary: `Nouvelle release « ${published.release.label} » proposée · v${published.release.version}`,
  };
}

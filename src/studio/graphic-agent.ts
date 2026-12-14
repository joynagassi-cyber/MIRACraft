import { makeId } from '../workspace/model.ts';
import type { ArtboardPage, CanvasObject } from '../workspace/model.ts';
import { findRelease, type BrandSystemV1, type BrandToken } from './brand-system.ts';

export type GraphicIntent = {
  kind: 'poster' | 'social' | 'flyer';
  title: string;
  audience?: string;
  detail: string;
  style: 'warm' | 'nature' | 'tech' | 'elegant' | 'modern';
  width: number;
  height: number;
  pageName: string;
  background: string;
  accent: string;
};

export type GraphicIntentInput = {
  brandSystem: BrandSystemV1 | null;
  releaseId?: string;
  request: string;
  idFactory?: (prefix: string) => string;
};

type Palette = { background: string; accent: string; ink: string; muted: string };

const PALETTES: Record<GraphicIntent['style'], Palette> = {
  warm: { background: '#FFF8F0', accent: '#EA580C', ink: '#3F2A1D', muted: '#7C5A45' },
  nature: { background: '#F5F8F1', accent: '#2F6B4F', ink: '#1F2A24', muted: '#5D6B5F' },
  tech: { background: '#F3F7FF', accent: '#2563EB', ink: '#0F172A', muted: '#52627A' },
  elegant: { background: '#F8F5EE', accent: '#C6A15B', ink: '#111111', muted: '#6B7280' },
  modern: { background: '#FBFCFF', accent: '#ED6848', ink: '#17181C', muted: '#5F616A' },
};

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').replace(/^[\s.,;:]+|[\s.,;:]+$/g, '').trim();
}

function sentenceCase(value: string): string {
  const trimmed = clean(value);
  return trimmed ? `${trimmed[0].toLocaleUpperCase('fr')}${trimmed.slice(1)}` : trimmed;
}

function quoted(request: string): string | undefined {
  return request.match(/[«"]([^»"]{2,120})[»"]/u)?.[1];
}

function titleFromRequest(request: string): string {
  const explicit = quoted(request);
  if (explicit) return sentenceCase(explicit);
  const conference = request.match(/conférence\s+(?:sur|autour de|:)\s+(.+?)(?:[.;!?]|$)/iu);
  if (conference) return sentenceCase(`Conférence sur ${clean(conference[1])}`);
  const launch = request.match(/lancement\s+(?:de|d['’])\s+(.+?)(?:[.;!?]|$)/iu);
  if (launch) return sentenceCase(`Lancement de ${clean(launch[1])}`);
  const announce = request.match(/(?:annoncer|présenter|promouvoir|mettre en avant)\s+(.+?)(?:[.;!?]|$)/iu);
  if (announce) return sentenceCase(clean(announce[1]));
  const subject = request.match(/(?:affiche|post|publication|visuel|flyer|bannière|banner|story)\s+(?:(?:promotionnelle?|sociale?|professionnelle?|éditoriale?)\s+)?(?:pour|sur|autour de|de|d['’])\s+(?:une?\s+|un\s+|le\s+|la\s+|les\s+|l['’])?(.+?)(?:[.;!?]|,\s*(?:style|public|avec|ton|ambiance|dans)|$)/iu);
  if (subject) return sentenceCase(clean(subject[1]));
  const first = request.split(/[.;!?]/u)[0] ?? request;
  return sentenceCase(first.replace(/^(?:crée|créer|fais|faire|génère|generer|je veux|je souhaite)\s+/iu, '').slice(0, 90));
}

function audienceFromRequest(request: string): string | undefined {
  const target = request.match(/public cible\s+(?:est\s+)?(?:constitué[e]?\s+d['’]|:)?\s*(.+?)(?:[.;!?]|$)/iu);
  if (target) return sentenceCase(clean(target[1]));
  const forAudience = request.match(/destiné[e]?\s+(?:aux|à|a)\s+(.+?)(?:[.;!?]|$)/iu);
  if (forAudience) return sentenceCase(clean(forAudience[1]));
  return undefined;
}

function styleFromRequest(request: string): GraphicIntent['style'] {
  const text = request.toLocaleLowerCase('fr');
  if (/chaleureu|orange|rouge|terracotta|artisanal/iu.test(text)) return 'warm';
  if (/nature|bio|vert|durable|éco|eco|plante/iu.test(text)) return 'nature';
  if (/tech|futur|digital|numérique|numerique|bleu|innovation/iu.test(text)) return 'tech';
  if (/luxe|élégant|elegant|premium|noir|or/iu.test(text)) return 'elegant';
  return 'modern';
}

function formatFromRequest(request: string): Pick<GraphicIntent, 'kind' | 'width' | 'height' | 'pageName'> {
  const text = request.toLocaleLowerCase('fr');
  if (/réseaux sociaux|reseaux sociaux|instagram|linkedin|post|story|social/iu.test(text)) {
    return { kind: 'social', width: 1080, height: 1350, pageName: 'Post 1080 × 1350' };
  }
  if (/flyer/iu.test(text)) return { kind: 'flyer', width: 1748, height: 2480, pageName: 'Flyer A5' };
  return { kind: 'poster', width: 2480, height: 3508, pageName: 'Affiche A4' };
}

export function isGraphicCreationRequest(request: string): boolean {
  return /affiche|poster|visuel|post|publication|sociale?|sociaux|flyer|bannière|banner|story|instagram|linkedin/iu.test(request);
}

function stripAudienceClause(value: string): string {
  return value.replace(/\s+(?:destinée?|destiné)\s+(?:à|aux?|pour)\b.*$/iu, '').replace(/\s+à destination de\b.*$/iu, '').trim();
}

export function analyzeGraphicIntent(request: string): GraphicIntent {
  const format = formatFromRequest(request);
  const style = styleFromRequest(request);
  const palette = PALETTES[style];
  return {
    ...format,
    title: stripAudienceClause(titleFromRequest(request)) || 'Votre prochain événement',
    audience: audienceFromRequest(request),
    detail: 'Date et lieu à préciser · informations à compléter',
    style,
    background: palette.background,
    accent: palette.accent,
  };
}

function fontTokens(tokens: BrandToken[]): { display?: string; body?: string } {
  const typography = tokens.filter((token) => token.type === 'typography');
  return {
    display: typography.find((token) => token.id === 'font.display')?.id ?? typography[0]?.id,
    body: typography.find((token) => token.id !== 'font.display')?.id ?? typography[0]?.id,
  };
}

function text(
  id: string,
  name: string,
  value: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontSize: number,
  fill: string,
  fontToken?: string,
): CanvasObject {
  return {
    id, name, kind: 'text', x, y, width, height, fill, stroke: 'none', strokeWidth: 0,
    text: value, fontSize, visible: true, locked: false, ...(fontToken ? { fontToken } : {}),
  };
}

function shape(id: string, name: string, x: number, y: number, width: number, height: number, fill: string, fillToken?: string): CanvasObject {
  return {
    id, name, kind: 'ellipse', x, y, width, height, fill, stroke: 'none', strokeWidth: 0,
    visible: true, locked: false, ...(fillToken ? { fillToken } : {}),
  };
}

function wrapTitle(value: string, max = 26): string {
  const words = value.split(/\s+/u);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) current = word;
    else if (`${current} ${word}`.length <= max) current = `${current} ${word}`;
    else { lines.push(current); current = word; }
  }
  if (current) lines.push(current);
  return lines.join('\n');
}

export function createGraphicPagesFromIntent(input: GraphicIntentInput): ArtboardPage[] {
  const intent = analyzeGraphicIntent(input.request);
  const release = input.brandSystem ? findRelease(input.brandSystem, input.releaseId) : null;
  const releaseId = release?.id ?? input.releaseId ?? 'brand-release-draft';
  const nextId = input.idFactory ?? makeId;
  const palette = PALETTES[intent.style];
  // Un document épinglé doit consommer le snapshot de sa release, jamais le
  // brouillon courant qui peut contenir des tokens non publiés.
  const tokens = release?.snapshot.tokens ?? input.brandSystem?.tokens ?? [];
  const fonts = fontTokens(tokens);
  const brandPrimary = tokens.find((token) => token.id === 'color.primary')?.value;
  const accent = brandPrimary ?? intent.accent;
  const accentToken = brandPrimary ? 'color.primary' : undefined;
  const margin = Math.round(intent.width * 0.08);
  const titleSize = Math.round(intent.height * (intent.kind === 'social' ? 0.065 : 0.05));
  const bodySize = Math.round(intent.height * (intent.kind === 'social' ? 0.028 : 0.022));
  const labelSize = Math.round(intent.height * 0.016);
  const title = wrapTitle(intent.title, intent.kind === 'social' ? 15 : 17);
  const titleLines = title.split('\n').length;
  const titleHeight = titleSize * 1.15 * titleLines;

  const objects: CanvasObject[] = [
    text(nextId('text'), 'Surtitre', 'ÉVÉNEMENT', margin, Math.round(intent.height * 0.1), Math.round(intent.width * 0.4), labelSize * 2, labelSize, palette.muted, fonts.body),
    text(nextId('text'), 'Titre', title, margin, Math.round(intent.height * 0.18), Math.round(intent.width * 0.62), titleHeight, titleSize, palette.ink, fonts.display),
    shape(nextId('shape'), 'Accent de marque', Math.round(intent.width * 0.74), Math.round(intent.height * 0.1), Math.round(intent.width * 0.18), Math.round(intent.width * 0.18), accent, accentToken),
    text(nextId('text'), 'Public', intent.audience ?? 'Public à préciser', margin, Math.round(intent.height * 0.52), Math.round(intent.width * 0.7), bodySize * 3, bodySize, palette.muted, fonts.body),
    text(nextId('text'), 'Informations pratiques', intent.detail, margin, Math.round(intent.height * 0.82), Math.round(intent.width * 0.7), bodySize * 2, bodySize, palette.muted, fonts.body),
    text(nextId('text'), 'Signature', input.brandSystem?.name ?? 'MIRACraft', margin, Math.round(intent.height * 0.92), Math.round(intent.width * 0.5), labelSize * 2, labelSize, palette.muted, fonts.body),
  ];

  return [{
    id: nextId('page'),
    name: intent.pageName,
    mode: 'graphic',
    width: intent.width,
    height: intent.height,
    unit: 'px',
    dpi: 300,
    background: palette.background,
    releaseId,
    brandRef: input.brandSystem
      ? { brandSystemId: input.brandSystem.id, brandReleaseId: releaseId, mode: 'pinned' }
      : undefined,
    objects,
  }];
}

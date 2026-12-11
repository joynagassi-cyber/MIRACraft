import { makeId } from '../workspace/model.ts';
import type { ArtboardPage, CanvasObject } from '../workspace/model.ts';
import { findRelease, type BrandSystemV1 } from './brand-system.ts';

export type CampaignOperationInput = {
  brandSystem: BrandSystemV1;
  releaseId?: string;
  request: string;
  idFactory?: (prefix: string) => string;
};

export function isCampaignRequest(request: string): boolean {
  return /campagne|déclin|declin|affiche|post|flyer|multipage/i.test(request);
}

function text(id: string, name: string, value: string, x: number, y: number, width: number, height: number, fontSize: number, fill = '#17181C'): CanvasObject {
  return {
    id, name, kind: 'text', x, y, width, height, fill, stroke: 'none', strokeWidth: 0,
    text: value, fontSize, visible: true, locked: false,
  };
}

function shape(id: string, name: string, x: number, y: number, width: number, height: number, fillToken: string): CanvasObject {
  return {
    id, name, kind: 'ellipse', x, y, width, height, fill: '#000000', stroke: 'none', strokeWidth: 0,
    visible: true, locked: false, fillToken,
  };
}

function page(input: {
  id: string;
  name: string;
  width: number;
  height: number;
  brandSystem: BrandSystemV1;
  releaseId: string;
  objects: CanvasObject[];
}): ArtboardPage {
  return {
    id: input.id,
    name: input.name,
    mode: 'graphic',
    width: input.width,
    height: input.height,
    unit: 'px',
    dpi: 300,
    background: '#FBFCFF',
    releaseId: input.releaseId,
    brandRef: {
      brandSystemId: input.brandSystem.id,
      brandReleaseId: input.releaseId,
      mode: 'pinned',
    },
    objects: input.objects,
  };
}

/**
 * Opération déterministe de démonstration : trois supports Graphic qui
 * consomment explicitement une release Brand, sans fournisseur LLM.
 */
export function createCampaignPages(input: CampaignOperationInput): ArtboardPage[] {
  const release = findRelease(input.brandSystem, input.releaseId);
  const releaseId = release.id;
  const nextId = input.idFactory ?? makeId;
  const brandName = input.brandSystem.name;
  const brief = input.brandSystem.brief.trim() || 'Campagne de démonstration';

  return [
    page({
      id: nextId('page'), name: 'Affiche A3', width: 3508, height: 4961, brandSystem: input.brandSystem, releaseId,
      objects: [
        text(nextId('text'), 'Titre de campagne', brandName, 120, 160, 2200, 260, 148),
        text(nextId('text'), 'Accroche', brief.slice(0, 120), 120, 450, 2200, 160, 58, '#4B4D55'),
        shape(nextId('shape'), 'Accent de marque', 120, 720, 520, 520, 'color.primary'),
        text(nextId('text'), 'Mention de démonstration', 'Données de démonstration · release ' + release.version, 120, 1400, 2200, 70, 34, '#6B6D75'),
      ],
    }),
    page({
      id: nextId('page'), name: 'Post 1080 × 1350', width: 1080, height: 1350, brandSystem: input.brandSystem, releaseId,
      objects: [
        text(nextId('text'), 'Titre', brandName, 72, 92, 900, 180, 92),
        text(nextId('text'), 'Accroche', brief.slice(0, 90), 72, 280, 900, 110, 36, '#4B4D55'),
        shape(nextId('shape'), 'Accent de marque', 600, 650, 360, 360, 'color.primary'),
        text(nextId('text'), 'Mention de démonstration', 'Données de démonstration · release ' + release.version, 72, 1220, 900, 48, 24, '#6B6D75'),
      ],
    }),
    page({
      id: nextId('page'), name: 'Flyer A5', width: 1748, height: 2480, brandSystem: input.brandSystem, releaseId,
      objects: [
        text(nextId('text'), 'Titre', brandName, 96, 120, 1500, 190, 108),
        text(nextId('text'), 'Accroche', brief.slice(0, 100), 96, 330, 1500, 130, 44, '#4B4D55'),
        shape(nextId('shape'), 'Accent de marque', 96, 620, 420, 420, 'color.primary'),
        text(nextId('text'), 'Mention de démonstration', 'Données de démonstration · release ' + release.version, 96, 2280, 1500, 54, 28, '#6B6D75'),
      ],
    }),
  ];
}

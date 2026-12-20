import { z } from 'zod';
import type { GraphicDocument } from '../workspace/model.ts';
import { validateAdjustments } from './image/adjustments.ts';

const id = z.string().min(1).max(160);
const color = z.string().min(1).max(80);

const BrandDocumentSchema = z.object({
  brief: z.string().max(4000),
  directions: z.array(z.string().max(400)),
  palette: z.array(z.object({ name: z.string().max(120), value: color, role: z.string().max(160) })),
  typography: z.array(z.object({ name: z.string().max(120), role: z.string().max(160) })),
  releaseId: z.string().min(1),
  releaseLabel: z.string().max(160),
});

const AssetRefSchema = z.object({
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  mimeType: z.string().min(1).max(120),
  bytes: z.number().int().nonnegative(),
});

const GradientSchema = z.object({
  type: z.enum(['linear', 'radial']),
  angle: z.number().finite(),
  stops: z
    .array(z.object({ offset: z.number().finite().min(0).max(1), color }))
    .min(2)
    .max(16),
});

/**
 * Une seule implémentation de la validation (`validateAdjustments`) : le schéma
 * l'appelle au lieu de redéclarer cinq fois les bornes. Un document accepté ici
 * est donc exactement un document que le rendu sait appliquer.
 */
const AdjustmentsSchema = z.array(z.unknown()).transform((value, ctx) => {
  const checked = validateAdjustments(value);
  if (!checked.ok) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: checked.message });
    return z.NEVER;
  }
  return checked.adjustments;
});

const AnchorEdgeSchema = z.enum(['start', 'center', 'end', 'stretch'])
const AnchorFraction = z.number().min(0).max(1)
const AnchorSchema = z.object({
  horizontal: AnchorEdgeSchema.optional(),
  vertical: AnchorEdgeSchema.optional(),
  left: AnchorFraction.optional(),
  right: AnchorFraction.optional(),
  top: AnchorFraction.optional(),
  bottom: AnchorFraction.optional(),
  scale: z.enum(['none', 'page']).optional(),
})

const CanvasObjectSchema = z.object({
  id,
  name: z.string().min(1).max(160),
  kind: z.enum(['rect', 'ellipse', 'text', 'path', 'image']),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  fill: color,
  stroke: color,
  strokeWidth: z.number().finite().nonnegative(),
  text: z.string().max(4000).optional(),
  fontSize: z.number().finite().positive().optional(),
  visible: z.boolean(),
  locked: z.boolean(),
  imageData: z.string().max(4_000_000).optional(),
  asset: AssetRefSchema.optional(),
  fillToken: z.string().max(120).optional(),
  strokeToken: z.string().max(120).optional(),
  fontToken: z.string().max(120).optional(),
  fontFamily: z.string().max(200).optional(),
  rotation: z.number().finite().optional(),
  opacity: z.number().finite().min(0).max(1).optional(),
  gradient: GradientSchema.optional(),
  mask: z.object({ objectId: id }).optional(),
  lineHeight: z.number().finite().min(0.5).max(3).optional(),
  letterSpacing: z.number().finite().min(-20).max(200).optional(),
  align: z.enum(['left', 'center', 'right']).optional(),
  hyphens: z.boolean().optional(),
  crop: z
    .object({
      x: z.number().finite().min(0).max(1),
      y: z.number().finite().min(0).max(1),
      width: z.number().finite().positive().max(1),
      height: z.number().finite().positive().max(1),
    })
    .refine((rect) => rect.x + rect.width <= 1 + 1e-9 && rect.y + rect.height <= 1 + 1e-9, {
      message: 'Le recadrage doit rester dans l’image (x + width ≤ 1, y + height ≤ 1).',
    })
    .optional(),
  fit: z.enum(['cover', 'contain', 'fill']).optional(),
  alphaMask: z.object({ imageData: z.string().min(1) }).optional(),
  adjust: AdjustmentsSchema.optional(),
  anchor: AnchorSchema.optional(),
});

const BrandRefSchema = z.object({
  brandSystemId: id,
  brandReleaseId: id,
  mode: z.enum(['pinned', 'follow-latest', 'selective']),
});

/**
 * Plafond du format, pas une préférence : `parseGraphicDocument` refuse au-delà, donc un document qui
 * le dépasse est illisible au rechargement. Les surfaces d'édition doivent s'arrêter avant.
 */
export const MAX_PAGE_OBJECTS = 2000
export const MAX_LAYER_CHILDREN = 2000

type LayerNodeOutput =
  | { kind: 'group'; id: string; name: string; visible: boolean; locked: boolean; children: LayerNodeOutput[] }
  | { kind: 'object'; id: string }

const LayerNodeSchema: z.ZodType<LayerNodeOutput, z.ZodTypeDef, unknown> = z.lazy(() => z.union([
  z.object({
    kind: z.literal('group'),
    id,
    name: z.string().min(1).max(160),
    visible: z.boolean(),
    locked: z.boolean(),
    children: z.array(LayerNodeSchema).max(MAX_LAYER_CHILDREN),
  }),
  z.object({ kind: z.literal('object'), id }),
]))

const PrintSpecSchema = z.object({
  bleed: z.number().finite().min(0).max(120),
  margin: z.number().finite().min(0).max(600),
  marks: z.boolean(),
});

const ArtboardPageSchema = z.object({
  id,
  name: z.string().min(1).max(160),
  mode: z.enum(['brand', 'graphic']),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  unit: z.enum(['px', 'mm', 'cm', 'in', 'pt']),
  dpi: z.number().finite().positive(),
  background: color,
  releaseId: id.optional(),
  brandRef: BrandRefSchema.optional(),
  print: PrintSpecSchema.optional(),
  objects: z.array(CanvasObjectSchema).max(MAX_PAGE_OBJECTS),
  layers: z.array(LayerNodeSchema).min(1).optional(),
});

const documentFields = {
  id,
  title: z.string().min(1).max(200),
  revision: z.number().int().positive(),
  updatedAt: z.string().datetime(),
  brand: BrandDocumentSchema,
};

export const GraphicDocumentV1Schema = z.object({
  schema: z.literal('miracraft.graphic/1').default('miracraft.graphic/1'),
  ...documentFields,
  pages: z.array(ArtboardPageSchema).min(1),
});

export const GraphicDocumentV2Schema = z.object({
  schema: z.literal('miracraft.graphic/2'),
  ...documentFields,
  pages: z.array(ArtboardPageSchema.extend({ layers: z.array(LayerNodeSchema).min(1) })).min(1),
});

export type GraphicDocumentV1 = z.infer<typeof GraphicDocumentV1Schema>;
export type GraphicDocumentV2 = z.infer<typeof GraphicDocumentV2Schema>;

export function brandSystemIdForProject(projectId: string): string {
  return `brand-${projectId}`;
}

/**
 * Charge un document Graphic V1 et complète les références Brand absentes
 * des projets enregistrés avant ADR-037/ADR-038. Retourne `null` si le
 * document est hors contrat : l'appelant conserve alors son fallback.
 */
export function parseGraphicDocument(value: unknown, projectId: string): GraphicDocument | null {
  // La version d'origine est conservée : charger un v1 ne le réécrit pas en v2. La migration
  // est une action explicite (`migrateV1ToV2`).
  const parsed = GraphicDocumentV2Schema.safeParse(value).success
    ? GraphicDocumentV2Schema.safeParse(value)
    : GraphicDocumentV1Schema.safeParse(value);
  if (!parsed.success) return null;
  const brandSystemId = brandSystemIdForProject(projectId);
  const pages = parsed.data.pages.map((page) => ({
    ...page,
    brandRef: page.brandRef ?? {
      brandSystemId,
      brandReleaseId: page.releaseId ?? parsed.data.brand.releaseId,
      mode: 'pinned' as const,
    },
  }));
  return { ...parsed.data, pages } as GraphicDocument;
}

export function isGraphicDocumentV1(value: unknown): value is GraphicDocumentV1 {
  return GraphicDocumentV1Schema.safeParse(value).success;
}

export function graphicDocumentVersion(value: unknown): 'miracraft.graphic/1' | 'miracraft.graphic/2' | null {
  if (GraphicDocumentV2Schema.safeParse(value).success) return 'miracraft.graphic/2';
  if (GraphicDocumentV1Schema.safeParse(value).success) return 'miracraft.graphic/1';
  return null;
}

import { z } from 'zod';
import type { GraphicDocument } from '../workspace/model.ts';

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
});

const BrandRefSchema = z.object({
  brandSystemId: id,
  brandReleaseId: id,
  mode: z.enum(['pinned', 'follow-latest', 'selective']),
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
  objects: z.array(CanvasObjectSchema).max(2000),
});

export const GraphicDocumentV1Schema = z.object({
  schema: z.literal('miracraft.graphic/1').default('miracraft.graphic/1'),
  id,
  title: z.string().min(1).max(200),
  revision: z.number().int().positive(),
  updatedAt: z.string().datetime(),
  pages: z.array(ArtboardPageSchema).min(1),
  brand: BrandDocumentSchema,
});

export type GraphicDocumentV1 = z.infer<typeof GraphicDocumentV1Schema>;

export function brandSystemIdForProject(projectId: string): string {
  return `brand-${projectId}`;
}

/**
 * Charge un document Graphic V1 et complète les références Brand absentes
 * des projets enregistrés avant ADR-037/ADR-038. Retourne `null` si le
 * document est hors contrat : l'appelant conserve alors son fallback.
 */
export function parseGraphicDocument(value: unknown, projectId: string): GraphicDocument | null {
  const parsed = GraphicDocumentV1Schema.safeParse(value);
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

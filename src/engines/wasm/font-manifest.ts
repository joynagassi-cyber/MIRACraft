import { z } from 'zod';

/** Manifeste des polices embarquées (ADR-034) : adressé par contenu, licence jointe. */
export const FontManifestSchema = z.object({
  schemaVersion: z.literal(1),
  fonts: z.array(z.object({
    family: z.string().min(1),
    weight: z.number().int().min(1).max(1000),
    style: z.enum(['normal', 'italic']),
    file: z.string().min(1),
    bytes: z.number().int().positive(),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    license: z.string().min(1),
    licenseFile: z.string().min(1),
    unicodeRanges: z.array(z.string().regex(/^U\+[0-9A-F]{4,6}(-[0-9A-F]{4,6})?$/)).min(1),
    subset: z.object({
      tool: z.string().min(1),
      layoutFeatures: z.array(z.string()),
      hinting: z.boolean(),
      desubroutinize: z.boolean(),
    }),
  })).min(1),
});
export type FontManifest = z.infer<typeof FontManifestSchema>;

export function parseFontManifest(input: unknown): FontManifest {
  return FontManifestSchema.parse(input);
}

/**
 * Import one-way `GraphicDocument` (prototype gelé) → document FigCraft (ADR-036).
 *
 * Le planificateur est pur : il produit la suite de requêtes gateway et le
 * rapport de pertes, sans exécuter le moteur. Les références `"${root}"`,
 * `"${last}"`, `"${page_N}"` et `"${frame_N}"` sont résolues par l'exécuteur.
 */
import type { ArtboardPage, CanvasObject, GraphicDocument } from '../../workspace/model';

export type ImportCommand = {
  commandId: string;
  params: Record<string, unknown>;
  /** Mémorise le premier nœud créé sous ce nom, pour les étapes suivantes. */
  capture?: string;
};

export type ImportLossCode =
  | 'PATH_GEOMETRY_MISSING'
  | 'IMAGE_DATA_MISSING'
  | 'TEXT_FONT_SIZE_DEFAULTED'
  | 'PAGE_BACKGROUND_NOT_REPRESENTED'
  | 'DPI_NOT_REPRESENTED'
  | 'BRAND_METADATA_NOT_IMPORTED'
  | 'OBJECT_HIDDEN'
  | 'OBJECT_LOCKED';

export type ImportLoss = {
  code: ImportLossCode;
  message: string;
  pageId?: string;
  objectId?: string;
};

export type GraphicImportPlan = {
  source: { documentId: string; revision: number; key: string };
  createDocument: { title: string; width: number; height: number; unit: ArtboardPage['unit']; colorProfile: 'srgb' };
  commands: ImportCommand[];
  losses: ImportLoss[];
  stats: { pages: number; objects: number; converted: number; skipped: number };
};

export function importKey(document: GraphicDocument): string {
  return `${document.id}@${document.revision}`;
}

const DEFAULT_FONT_SIZE = 16;

function base64FromDataUrl(value: string): string | null {
  const match = /^data:[^;,]+;base64,(.+)$/.exec(value);
  return match ? match[1] : null;
}

export type ImageResolver = (object: CanvasObject) => string | null | undefined;

function objectCommands(
  page: ArtboardPage,
  object: CanvasObject,
  parent: string,
  losses: ImportLoss[],
  converted: { count: number },
  resolveImageData?: ImageResolver,
): ImportCommand[] {
  const common = { parent, x: object.x, y: object.y, width: object.width, height: object.height };
  const props: Record<string, unknown> = { name: object.name };
  if (object.fill) props.fill = object.fill;

  const commands: ImportCommand[] = [];
  switch (object.kind) {
    case 'rect':
    case 'ellipse':
      commands.push({
        commandId: object.kind === 'rect' ? 'shape.rectangle' : 'shape.ellipse',
        params: { ...common, props },
        capture: 'last',
      });
      break;
    case 'text': {
      if (!object.fontSize) {
        losses.push({
          code: 'TEXT_FONT_SIZE_DEFAULTED',
          message: `taille de police absente, ${DEFAULT_FONT_SIZE} px appliqué`,
          pageId: page.id,
          objectId: object.id,
        });
      }
      commands.push({
        commandId: 'text.create',
        params: {
          parent,
          x: object.x,
          y: object.y,
          text: object.text ?? object.name,
          props: { ...props, fontSize: object.fontSize ?? DEFAULT_FONT_SIZE },
        },
        capture: 'last',
      });
      break;
    }
    case 'image': {
      const source = object.imageData ?? resolveImageData?.(object) ?? null;
      const data = source ? base64FromDataUrl(source) : null;
      if (!data) {
        losses.push({
          code: 'IMAGE_DATA_MISSING',
          message: 'image sans données intégrées : objet ignoré',
          pageId: page.id,
          objectId: object.id,
        });
        return [];
      }
      commands.push({ commandId: 'image.place', params: { data }, capture: 'last' });
      commands.push({
        commandId: 'node.set',
        params: { ids: ['${last}'], props: { x: object.x, y: object.y, width: object.width, height: object.height, name: object.name } },
      });
      break;
    }
    case 'path':
      losses.push({
        code: 'PATH_GEOMETRY_MISSING',
        message: 'le prototype ne stocke pas la géométrie du tracé : objet ignoré',
        pageId: page.id,
        objectId: object.id,
      });
      return [];
  }

  // L'épaisseur de trait est une propriété de nœud (`strokeWeight`), pas du paint :
  // `stroke.set` n'accepte que ids/index/paint/color/opacity/visible/blend.
  if (object.stroke && object.strokeWidth > 0) {
    commands.push({
      commandId: 'node.set',
      params: { ids: ['${last}'], props: { stroke: object.stroke, strokeWeight: object.strokeWidth } },
    });
  }
  if (!object.visible) {
    commands.push({ commandId: 'node.set', params: { ids: ['${last}'], props: { visible: false } } });
  }
  if (object.locked) {
    commands.push({ commandId: 'node.set', params: { ids: ['${last}'], props: { locked: true } } });
  }
  converted.count += 1;
  return commands;
}

export function planGraphicImport(document: GraphicDocument, options: { resolveImageData?: ImageResolver } = {}): GraphicImportPlan {
  const losses: ImportLoss[] = [];
  const commands: ImportCommand[] = [];
  const converted = { count: 0 };
  let objectCount = 0;

  const first = document.pages[0];
  if (!first) throw new Error(`document ${document.id} sans page : rien à importer`);

  document.pages.forEach((page, pageIndex) => {
    let parent = '${root}';
    if (pageIndex > 0) {
      commands.push({ commandId: 'page.add', params: { name: page.name }, capture: `page_${pageIndex}` });
      commands.push({
        commandId: 'frame.create',
        params: { parent: `\${page_${pageIndex}}`, x: 0, y: 0, width: page.width, height: page.height },
        capture: `frame_${pageIndex}`,
      });
      parent = `\${frame_${pageIndex}}`;
    }
    if (page.background && page.background.toLowerCase() !== '#ffffff') {
      losses.push({
        code: 'PAGE_BACKGROUND_NOT_REPRESENTED',
        message: `fond de page ${page.background} non représenté dans le document FigCraft`,
        pageId: page.id,
      });
    }
    if (page.dpi && page.dpi !== 96) {
      losses.push({ code: 'DPI_NOT_REPRESENTED', message: `dpi ${page.dpi} non représenté`, pageId: page.id });
    }
    for (const object of page.objects) {
      objectCount += 1;
      commands.push(...objectCommands(page, object, parent, losses, converted, options.resolveImageData));
    }
  });

  if (document.brand) {
    losses.push({
      code: 'BRAND_METADATA_NOT_IMPORTED',
      message: 'BrandDocument conservé dans le projet source, non importé dans la composition',
    });
  }

  return {
    source: { documentId: document.id, revision: document.revision, key: importKey(document) },
    createDocument: {
      title: document.title,
      width: first.width,
      height: first.height,
      unit: first.unit,
      colorProfile: 'srgb',
    },
    commands,
    losses,
    stats: { pages: document.pages.length, objects: objectCount, converted: converted.count, skipped: objectCount - converted.count },
  };
}

/** Remplace `"${name}"` par la valeur capturée. Une référence inconnue lève. */
export function resolveImportParams(
  params: Record<string, unknown>,
  variables: Record<string, string>,
): Record<string, unknown> {
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') {
      const match = /^\$\{([A-Za-z0-9_]+)\}$/.exec(value);
      if (!match) return value;
      const resolved = variables[match[1]];
      if (!resolved) throw new Error(`référence de nœud inconnue : \${${match[1]}}`);
      return resolved;
    }
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, inner]) => [key, walk(inner)]));
    }
    return value;
  };
  return walk(params) as Record<string, unknown>;
}

export type ImportCommandResult = { changedNodeIds?: string[] };

/** Applique le plan : une étape en échec devient une perte, jamais une exception. */
export async function executeGraphicImport(
  plan: GraphicImportPlan,
  run: (commandId: string, params: Record<string, unknown>) => Promise<ImportCommandResult>,
  initialVariables: Record<string, string> = {},
): Promise<{ variables: Record<string, string>; failures: Array<{ commandId: string; message: string }> }> {
  const variables = { ...initialVariables };
  const failures: Array<{ commandId: string; message: string }> = [];
  for (const command of plan.commands) {
    try {
      const params = resolveImportParams(command.params, variables);
      const result = await run(command.commandId, params);
      const created = result.changedNodeIds?.[0];
      if (command.capture && created) variables[command.capture] = created;
      if (command.capture) variables.last = created ?? variables.last;
    } catch (cause) {
      failures.push({ commandId: command.commandId, message: cause instanceof Error ? cause.message : String(cause) });
    }
  }
  return { variables, failures };
}

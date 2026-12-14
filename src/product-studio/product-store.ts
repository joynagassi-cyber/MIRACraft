import { sha256Hex } from '../engines/container.ts'
import type { BrandRef } from '../workspace/model.ts'
import type { KeyValueStorage } from '../workspace/asset-store.ts'
import { canonicalJson } from '../workspace/revision-store.ts'
import {
  ProductModelError,
  canonicalProductJson,
  createEmptyProductProject,
  parseProductProject,
  type ProductProjectV1,
} from './product-model.ts'

export type ProductStoreErrorCode = 'CORRUPT_STORAGE' | 'REVISION_CONFLICT' | 'INVALID'

export class ProductStoreError extends Error {
  readonly code: ProductStoreErrorCode

  constructor(code: ProductStoreErrorCode, message: string) {
    super(message)
    this.name = 'ProductStoreError'
    this.code = code
  }
}

type StoredProduct = {
  sha256: string
  project: ProductProjectV1
}

export class ProductProjectStore {
  private readonly storage: KeyValueStorage

  constructor(storage: KeyValueStorage) {
    this.storage = storage
  }

  private key(projectId: string): string {
    return `product/${encodeURIComponent(projectId)}`
  }

  async load(projectId: string): Promise<ProductProjectV1 | null> {
    const raw = await this.storage.get(this.key(projectId))
    if (raw === null) return null
    let value: unknown
    try {
      value = JSON.parse(raw)
    } catch {
      throw new ProductStoreError('CORRUPT_STORAGE', `projet produit illisible pour ${projectId}`)
    }
    const record = value as Partial<StoredProduct>
    const projectValue = record.project ?? value
    let project: ProductProjectV1
    try {
      project = parseProductProject(projectValue)
    } catch (error) {
      throw new ProductStoreError('CORRUPT_STORAGE', error instanceof Error ? error.message : String(error))
    }
    const expected = record.sha256
    if (expected) {
      const rawHash = sha256Hex(new TextEncoder().encode(canonicalJson(projectValue)))
      const parsedHash = sha256Hex(new TextEncoder().encode(canonicalProductJson(project)))
      if (expected !== rawHash && expected !== parsedHash) {
        throw new ProductStoreError('CORRUPT_STORAGE', `empreinte produit invalide pour ${projectId}`)
      }
    }
    return project
  }

  async ensure(projectId: string, brandRef: BrandRef): Promise<ProductProjectV1> {
    const existing = await this.load(projectId)
    if (existing) return existing
    const project = createEmptyProductProject(projectId, brandRef)
    await this.save(project, null)
    return project
  }

  async save(project: ProductProjectV1, expectedRevision: number | null): Promise<{ status: 'saved' | 'unchanged'; sha256: string }> {
    const parsed = parseProductProject(project)
    const current = await this.load(projectIdFromProject(parsed))
    if (current && expectedRevision !== null && current.revision !== expectedRevision) {
      throw new ProductStoreError('REVISION_CONFLICT', `révision attendue ${expectedRevision}, révision stockée ${current.revision}`)
    }
    const canonical = canonicalProductJson(parsed)
    const sha256 = sha256Hex(new TextEncoder().encode(canonical))
    if (current && canonicalProductJson(current) === canonical) return { status: 'unchanged', sha256 }
    const record: StoredProduct = { sha256, project: parsed }
    await this.storage.set(this.key(projectIdFromProject(parsed)), JSON.stringify(record))
    return { status: 'saved', sha256 }
  }

  async remove(projectId: string): Promise<void> {
    await this.storage.remove(this.key(projectId))
  }
}

export function projectIdFromProductId(productId: string): string {
  return productId.startsWith('product-') ? productId.slice('product-'.length) : productId
}

function projectIdFromProject(project: ProductProjectV1): string {
  return projectIdFromProductId(project.id)
}

export function isProductModelError(error: unknown): error is ProductModelError {
  return error instanceof ProductModelError
}

export function countLocalProductProjects(prefix = 'miracraft.product.v1.'): number {
  try {
    const storage = globalThis.localStorage
    if (!storage) return 0
    return Object.keys(storage).filter((key) => key.startsWith(`${prefix}product/`)).length
  } catch {
    return 0
  }
}

export type LocalProductSummary = {
  projectId: string
  title: string
  revision: number
  updatedAt: string
}

/** Liste les projets Product Design réellement présents dans le stockage local. */
export function listLocalProductProjects(prefix = 'miracraft.product.v1.'): LocalProductSummary[] {
  try {
    const storage = globalThis.localStorage
    if (!storage) return []
    const projects: LocalProductSummary[] = []
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index)
      if (!key?.startsWith(`${prefix}product/`)) continue
      const raw = storage.getItem(key)
      if (!raw) continue
      try {
        const value = JSON.parse(raw) as Partial<StoredProduct>
        const project = parseProductProject(value.project ?? value)
        projects.push({
          projectId: projectIdFromProductId(project.id),
          title: project.title,
          revision: project.revision,
          updatedAt: project.updatedAt,
        })
      } catch {
        // Un projet illisible reste dans le stockage ; il n'est pas proposé à l'ouverture.
      }
    }
    return projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  } catch {
    return []
  }
}

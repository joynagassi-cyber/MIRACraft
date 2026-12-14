import type { CSSProperties } from 'react'
import type { DesignSystemReference } from './product-model.ts'

export function designSystemCssVars(system: DesignSystemReference | null): CSSProperties {
  if (!system) return {}
  const values = new Map(system.tokens.map((token) => [token.id, token.value]))
  return Object.fromEntries(system.tokenBindings.map((binding) => [binding.cssVariable, values.get(binding.brandTokenId) ?? binding.fallback])) as CSSProperties
}

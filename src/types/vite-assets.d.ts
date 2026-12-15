/**
 * Assets importés par URL (`?url`), résolus par Vite au build.
 * Sans cette déclaration, TypeScript refuse l'import du `.wasm`.
 */
declare module '*?url' {
  const url: string
  export default url
}

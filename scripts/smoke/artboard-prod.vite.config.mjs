// Build de production du composant d'artboard seul, pour l'exercer dans un navigateur.
//
// Le développement n'est pas la production : `?url` sur le WASM, l'interop CommonJS de
// `canvaskit-wasm` et l'émission de la police passent par Rollup, pas par le serveur de dev.
// Ce build est isolé (`artifacts/artboard-prod`) pour ne pas embarquer une page de contrôle
// dans le `dist` de l'application.
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')

export default {
  root,
  base: './',
  logLevel: 'error',
  build: {
    outDir: 'artifacts/artboard-prod',
    emptyOutDir: true,
    rollupOptions: {
      input: { artboard: resolve(root, 'artboard-check.html') },
    },
  },
}

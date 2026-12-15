import { createRoot } from 'react-dom/client'
import { SceneArtboard } from '../workspace/SceneArtboard'
import { createDemoDocument } from '../workspace/model'

/**
 * Page de vérification, pas de production : monte **uniquement** `SceneArtboard`
 * avec le document de démonstration, pour qu'un navigateur réel puisse prouver
 * que le moteur charge et rend des pixels (voir `scripts/verify-artboard-browser.mjs`).
 */
const container = document.getElementById('root')
if (!container) throw new Error('Conteneur #root absent.')
createRoot(container).render(<SceneArtboard document={createDemoDocument()} pageId="page-graphic" />)

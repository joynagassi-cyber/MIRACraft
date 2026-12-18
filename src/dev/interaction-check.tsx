import { createRoot } from 'react-dom/client'
import { StudioWorkspace } from '../workspace/StudioWorkspace'
import '../workspace/studio-workspace.css'

/**
 * Page de vérification, pas de production : monte le **vrai** `StudioWorkspace`
 * (donc le vrai câblage pointeur → geste → document) sur un projet local, pour
 * qu'un navigateur réel prouve sélectionner / déplacer / tourner / annuler.
 *
 * Rien n'est simulé : ni les événements (Playwright envoie de vrais pointeurs),
 * ni le document (le dépôt local le construit comme en production).
 */
const container = document.getElementById('root')
if (!container) throw new Error('Conteneur #root absent.')

createRoot(container).render(
  <StudioWorkspace
    studio="graphic"
    projectId="interaction-check"
    onBack={() => {}}
    onSwitchStudio={() => {}}
    themeChoice="system"
    onThemeChange={() => {}}
    highContrast={false}
    onHighContrastChange={() => {}}
    reduceMotion
    onReduceMotionChange={() => {}}
    textSize="md"
    onTextSizeChange={() => {}}
  />,
)

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGraphicPagesFromIntent } from '../graphic-agent.ts'
import { auditPoster } from './audit.ts'
import { contrastRatio } from './color.ts'
import { composePoster, PosterComposeError, type PosterBrief } from './compose.ts'
import { tableMeasure } from './measure.ts'
import { skiaMeasure } from './measure-skia.server.ts'

const skia = skiaMeasure()

const PALETTE = { background: '#FBFCFF', ink: '#17181C', muted: '#5F616A', accent: '#ED6848' }

function brief(overrides: Partial<PosterBrief> = {}): PosterBrief {
  return {
    title: "Conférence sur l'entrepreneuriat des jeunes",
    kicker: 'Rencontre annuelle',
    audience: 'Étudiants et jeunes entrepreneurs',
    details: ['Jeudi 12 mars 2026 · 18 h 30', 'Halle aux grains, Saint-Étienne', 'Entrée libre sur réservation'],
    signature: 'MIRACraft',
    width: 2480,
    height: 3508,
    pageName: 'Affiche A4',
    palette: PALETTE,
    ...overrides,
  }
}

let counter = 0
const idFactory = (prefix: string) => `${prefix}-${(counter += 1)}`

test('la table de largeurs ne sous-estime pas le Skia de référence', () => {
  const samples: [string, number][] = [
    ['ÉVÉNEMENT', 56],
    ['Conférence sur l’entrepreneuriat des jeunes', 210],
    ['AV', 400],
    ['W.', 120],
    ['To', 300],
    ['LT', 300],
    ['fi fl ffi', 96],
    ['MIRACraft — 2026', 64],
    ['0123456789', 100],
    ['@#&*/+=%_', 88],
  ]
  let worstUnder = 0
  let worstOver = 0
  for (const [text, size] of samples) {
    const delta = (tableMeasure(text, size) - skia(text, size)) / skia(text, size)
    worstUnder = Math.min(worstUnder, delta)
    worstOver = Math.max(worstOver, delta)
  }
  // Sous-estimer ferait déborder la mise en page ; surestimer ne coûte qu'un retour à la ligne
  // précoce. Le Skia de référence crène les paires (« To » : −16 %), la table non.
  assert.ok(worstUnder > -0.001, `la table sous-estime de ${(worstUnder * 100).toFixed(3)} %`)
  assert.ok(worstOver < 0.17, `la table surestime de ${(worstOver * 100).toFixed(3)} %`)
})

test('six briefs composés passent le contrôle de composition', () => {
  const briefs = [
    brief(),
    brief({ width: 1080, height: 1350, pageName: 'Post 1080 × 1350', title: 'Atelier de céramique' }),
    brief({ title: 'Festival international des musiques improvisées de la ville de Saint-Étienne', details: ['Samedi 4 avril 2026', 'Parc de l’Europe'] }),
    brief({ title: 'Lancement de la collection Automne-Hiver', palette: { background: '#F8F5EE', ink: '#111111', muted: '#6B7280', accent: '#C6A15B' } }),
    brief({ width: 1748, height: 2480, pageName: 'Flyer A5', title: 'Portes ouvertes à la ferme pédagogique', audience: 'Familles et écoles' }),
    brief({ title: 'Les modèles de langage et leurs limites', audience: undefined, details: ['Mardi 9 juin 2026 · 14 h'] }),
  ]
  for (const input of briefs) {
    const page = composePoster(input, { idFactory, measure: skia })
    const issues = auditPoster(page, { measure: skia })
    assert.deepEqual(issues, [], `${input.title} : ${issues.map((issue) => `${issue.code} ${issue.detail}`).join(' · ')}`)
  }
})

test('un titre de 300 caractères échoue explicitement au lieu de déborder', () => {
  const impossible = brief({ title: 'Mot '.repeat(75).trim() })
  assert.throws(
    () => composePoster(impossible, { idFactory, measure: skia }),
    (error: unknown) => error instanceof PosterComposeError && error.code === 'TITLE_TOO_LONG' && /ne tient pas en 4 lignes/u.test(error.message),
  )
})

test('la composition est déterministe à identifiants fixés', () => {
  const first = composePoster(brief(), { idFactory: () => 'fixe', measure: skia })
  const second = composePoster(brief(), { idFactory: () => 'fixe', measure: skia })
  assert.deepEqual(first, second)
})

test('une palette qui échoue AA est corrigée, pas recopiée', () => {
  const elegant = { background: '#F8F5EE', ink: '#111111', muted: '#6B7280', accent: '#C6A15B' }
  assert.ok((contrastRatio(elegant.muted, elegant.background) ?? 0) < 4.5, 'la palette de départ doit échouer AA')
  const page = composePoster(brief({ palette: elegant }), { idFactory, measure: skia })
  for (const object of page.objects.filter((candidate) => candidate.kind === 'text')) {
    assert.ok((contrastRatio(object.fill, page.background) ?? 0) >= 4.5, `${object.name} reste à ${object.fill}`)
  }
})

test('l’agent Graphic ne produit plus de débordement ni de chevauchement', () => {
  const requests = [
    "Crée une affiche professionnelle pour annoncer une conférence sur l'entrepreneuriat des jeunes. Style moderne et chaleureux, public cible : étudiants et jeunes entrepreneurs.",
    'Crée un post Instagram chaleureux pour annoncer un atelier.',
    'Crée une affiche pour le festival international des musiques improvisées de la ville de Saint-Étienne.',
    'Affiche élégante pour le lancement de la collection Automne-Hiver de la maison.',
    'Flyer nature pour une journée portes ouvertes à la ferme pédagogique.',
    'Visuel tech pour une conférence sur les modèles de langage et leurs limites.',
  ]
  const layoutCodes = new Set(['OUT_OF_MARGIN', 'OVERLAP', 'TEXT_OVERFLOW', 'LOW_CONTRAST'])
  for (const request of requests) {
    const page = createGraphicPagesFromIntent({ brandSystem: null, request, idFactory })[0]
    const issues = auditPoster(page, { measure: skia }).filter((issue) => layoutCodes.has(issue.code))
    assert.deepEqual(issues, [], `${request.slice(0, 40)}… : ${issues.map((issue) => issue.code).join(',')}`)
  }
})

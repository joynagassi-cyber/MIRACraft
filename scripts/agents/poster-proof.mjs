#!/usr/bin/env node
// Preuve « créer une affiche » de bout en bout, sans navigateur ni modèle : six demandes réelles
// passent par l'agent Graphic (déterministe), sont contrôlées par l'audit de composition, puis
// rendues par le Skia de référence. Les PNG atterrissent dans artifacts/poster/ pour être regardés.
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createGraphicPagesFromIntent } from '../../src/studio/graphic-agent.ts'
import { auditPoster, textCentroid } from '../../src/studio/poster/audit.ts'
import { buildScene } from '../../src/studio/scene/build-scene.ts'
import { renderSceneToPng } from '../../src/studio/scene/render-skia.server.ts'
import { skiaMeasure } from '../../src/studio/poster/measure-skia.server.ts'

const root = resolve(import.meta.dirname, '../..')
const outDir = resolve(root, 'artifacts/poster')
mkdirSync(outDir, { recursive: true })

const REQUESTS = [
  "Crée une affiche professionnelle pour annoncer une conférence sur l'entrepreneuriat des jeunes. Style moderne et chaleureux, public cible : étudiants et jeunes entrepreneurs.",
  'Crée un post Instagram chaleureux pour annoncer un atelier.',
  'Crée une affiche pour le festival international des musiques improvisées de la ville de Saint-Étienne.',
  'Affiche élégante pour le lancement de la collection Automne-Hiver de la maison.',
  'Flyer nature pour une journée portes ouvertes à la ferme pédagogique.',
  'Visuel tech pour une conférence sur les modèles de langage et leurs limites.',
]

const measure = skiaMeasure()
const report = []
for (const [index, request] of REQUESTS.entries()) {
  const page = createGraphicPagesFromIntent({ brandSystem: null, request })[0]
  const issues = auditPoster(page, { measure })
  const png = await renderSceneToPng(buildScene({ id: `proof-${index}`, revision: 1, pages: [page] }), { scale: 0.25 })
  const file = resolve(outDir, `affiche-${index + 1}.png`)
  writeFileSync(file, png.png)
  const title = page.objects.find((object) => object.name === 'Titre')
  report.push({
    demande: request.slice(0, 60),
    titre: (title?.text ?? '').replace(/\n/gu, ' '),
    taille: `${page.width}×${page.height}`,
    policeTitre: title?.fontSize,
    centreDeGravite: Math.round(textCentroid(page) * 100) / 100,
    problemes: issues.map((issue) => `${issue.code}: ${issue.detail}`),
    png: file.replace(`${root}/`, ''),
  })
  console.log(`affiche-${index + 1}.png  ${page.width}×${page.height}  titre ${title?.fontSize} px  centre ${(textCentroid(page) * 100).toFixed(0)} %  ${issues.length} problème(s)`)
  for (const issue of issues) console.log(`   ${issue.code} — ${issue.detail}`)
}
writeFileSync(resolve(outDir, 'report.json'), JSON.stringify(report, null, 2))
console.log(`\n${report.length} affiches rendues dans artifacts/poster/ · ${report.reduce((total, item) => total + item.problemes.length, 0)} problème(s) au total`)

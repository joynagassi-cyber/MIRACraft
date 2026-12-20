// Zone propriétés : sélection par l'arbre d'objets, déplacement par la saisie, renommage, verrou,
// annulation exacte, persistance. La sélection par l'arbre évite de dépendre du hit-test au zoom.
export default async function properties(session) {
  const { page } = session
  const steps = []
  const record = (step, ok, detail) => steps.push({ step, ok, detail })
  const xField = () => page.locator('.mc-property-section').filter({ hasText: 'Position' }).locator('input[type="number"]').first()
  const renameField = () => page.getByLabel('Renommer l’objet')

  await session.goto('#/studio/graphic?project=properties-scenario')
  await page.getByRole('tab', { name: 'Objets' }).click()
  const firstRow = page.locator('.mc-object-row').first()
  await firstRow.waitFor({ timeout: 20000 })
  const originalName = await firstRow.locator('.mc-object-select span').innerText()
  await firstRow.locator('.mc-object-select').click()
  await page.getByRole('tab', { name: 'Propriétés' }).click()
  await session.settle(300)
  const selectedName = await renameField().inputValue()
  record('sélection par l’arbre', selectedName === originalName, `« ${selectedName} »`)

  const originalX = await xField().inputValue()
  await xField().fill('120')
  await xField().press('Enter')
  await session.settle(300)
  const movedX = await xField().inputValue()
  record('déplacement par la saisie', movedX === '120' && movedX !== originalX, `${originalX} → ${movedX}`)

  await page.locator('.mc-canvas-label').click()
  await page.keyboard.press('Control+z')
  await session.settle(400)
  const restoredX = await xField().inputValue()
  record('annulation exacte', restoredX === originalX, `${movedX} → ${restoredX}`)

  const undoAfterOne = await page.getByRole('button', { name: /annuler/i }).first().isDisabled()
  record('aucune révision fantôme', undoAfterOne, `historique vide après une annulation = ${undoAfterOne}`)

  await renameField().fill('Objet du scénario')
  await renameField().press('Enter')
  await page.getByRole('tab', { name: 'Objets' }).click()
  await session.settle(300)
  const renamed = await page.locator('.mc-object-row').filter({ hasText: 'Objet du scénario' }).count()
  record('renommage', renamed === 1, `« ${originalName} » → « Objet du scénario »`)

  await page.locator('.mc-object-row').filter({ hasText: 'Objet du scénario' }).getByLabel('Verrouiller le calque').click()
  await session.settle(300)
  const locked = await page.locator('.mc-object-row').filter({ hasText: 'Objet du scénario' }).getByLabel('Déverrouiller le calque').getAttribute('aria-pressed')
  record('verrou', locked === 'true', `aria-pressed=${locked}`)
  await session.shot('01-proprietes')

  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: 'Objets' }).click()
  const row = page.locator('.mc-object-row').filter({ hasText: 'Objet du scénario' })
  await row.waitFor({ timeout: 20000 })
  const persistedLock = await row.getByLabel('Déverrouiller le calque').getAttribute('aria-pressed')
  record('persistance après rechargement', persistedLock === 'true', `verrou=${persistedLock}`)

  return { steps, ok: steps.every((item) => item.ok) }
}

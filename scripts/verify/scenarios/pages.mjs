// Zone pages : ajouter, renommer, réordonner, dupliquer, supprimer, puis recharger.
// Le rechargement est l'étape qui prouve la persistance ; sans elle, tout le reste ne prouve
// qu'un état en mémoire.
export default async function pages(session) {
  const { page } = session
  const steps = []
  const record = (step, ok, detail) => steps.push({ step, ok, detail })
  const items = () => page.locator('.mc-page-item')
  const names = async () => items().locator('.mc-page-name').allInnerTexts()

  await session.goto('#/studio/graphic?project=pages-scenario')
  await items().first().waitFor({ timeout: 20000 })
  const initial = await items().count()
  record('liste initiale', initial >= 1, `pages=${initial}`)

  await page.getByRole('button', { name: 'Ajouter une page' }).click()
  await session.settle(300)
  const afterAdd = await items().count()
  record('ajout', afterAdd === initial + 1, `${initial} → ${afterAdd}`)

  const activeName = await items().locator('.mc-page-select[aria-current="page"] .mc-page-name').innerText()
  await items().locator('.mc-page-select[aria-current="page"]').locator('xpath=..').locator('.mc-page-menu-trigger').click()
  await page.getByRole('menuitem', { name: 'Renommer' }).click()
  const field = page.getByLabel('Nom de la page')
  await field.fill('Annexe du scénario')
  await field.press('Enter')
  await session.settle(300)
  const renamed = (await names()).includes('Annexe du scénario')
  record('renommage', renamed, `« ${activeName} » → « Annexe du scénario »`)

  const before = await names()
  await items().filter({ hasText: 'Annexe du scénario' }).locator('.mc-page-select').focus()
  await page.keyboard.press('Alt+ArrowUp')
  await session.settle(300)
  const after = await names()
  const movedUp = after.indexOf('Annexe du scénario') === before.indexOf('Annexe du scénario') - 1
  record('réordonnancement Alt+↑', movedUp, `${before.join(' | ')} → ${after.join(' | ')}`)

  await page.locator('.mc-page-item.is-active .mc-page-menu-trigger').click()
  await page.getByRole('menuitem', { name: 'Dupliquer' }).click()
  await session.settle(300)
  const afterDuplicate = await items().count()
  record('duplication', afterDuplicate === afterAdd + 1, `${afterAdd} → ${afterDuplicate}`)

  await page.locator('.mc-page-item.is-active .mc-page-menu-trigger').click()
  await page.getByRole('menuitem', { name: 'Supprimer' }).click()
  await page.getByRole('button', { name: 'Supprimer la page' }).click()
  await session.settle(300)
  const afterDelete = await items().count()
  record('suppression', afterDelete === afterAdd, `${afterDuplicate} → ${afterDelete}`)

  const keptNames = await names()
  await session.shot('01-pages')
  await page.reload({ waitUntil: 'networkidle' })
  await items().first().waitFor({ timeout: 20000 })
  const afterReload = await names()
  const persisted = afterReload.length === keptNames.length && afterReload.every((name, index) => name === keptNames[index])
  record('persistance après rechargement', persisted, `${afterReload.join(' | ')}`)

  return { steps, ok: steps.every((item) => item.ok) }
}

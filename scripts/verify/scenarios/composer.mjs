// Scénario de référence : du champ de l'agent à l'affiche acceptée, puis au moteur.
// Chaque étape consigne un état observable, jamais une intention.
export default async function composer(session) {
  const { page } = session
  const steps = []
  const record = (step, ok, detail) => steps.push({ step, ok, detail })

  await session.goto('#/studio/graphic?project=drive')
  const composer = page.locator('.mc-agent-composer')
  await composer.waitFor({ timeout: 20000 })
  record('champ visible', await composer.isVisible(), await composer.getAttribute('class'))

  const field = page.locator('#mc-agent-input')
  await field.fill('Crée une affiche A4 pour une conférence étudiante')
  await session.shot('01-demande')
  record('bouton d’envoi actif', await page.locator('.mc-send-button').isEnabled(), await field.inputValue())

  await page.locator('.mc-send-button').click()
  await page.locator('.mc-proposal-card').waitFor({ timeout: 15000 })
  await session.settle(600)
  await session.shot('02-proposition')
  record('proposition affichée', true, (await page.locator('.mc-proposal-card').innerText()).slice(0, 120).replace(/\n/g, ' | '))

  await page.locator('.mc-proposal-card').getByRole('button', { name: /accepter/i }).click()
  await session.settle(700)
  await session.shot('03-acceptee')
  const accepted = await page.getByText(/appliquée|appliquee/i).count()
  record('proposition appliquée', accepted > 0, `mentions=${accepted}`)

  const texts = await page.locator('.mc-artboard-svg text').count()
  record('texte dans la scène', texts > 0, `nœuds=${texts}`)

  await page.getByRole('button', { name: /moteur/i }).click()
  await session.settle(1200)
  const canvas = await page.locator('canvas').count()
  const svgVisible = await page.locator('.mc-artboard-svg').count()
  await session.shot('04-moteur')
  record('moteur dessine', canvas > 0, `canvas=${canvas} svg=${svgVisible}`)

  return { steps, ok: steps.every((item) => item.ok) }
}

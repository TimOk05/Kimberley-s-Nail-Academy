import { expect, test } from '@playwright/test'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const axePath = require.resolve('axe-core/axe.min.js')
const bookSolo = 'https://booksolo.co/kimberleys-nails/book'
const instagram = 'https://www.instagram.com/kimberleys.nails/'

for (const width of [320, 390, 768, 1440]) {
  test(`the ${width}px page loads its images and stays within the viewport`, async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('requestfailed', (request) => errors.push(`${request.failure()?.errorText}: ${request.url()}`))
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`)
    })
    await page.setViewportSize({ width, height: 850 })
    await page.goto('./')
    await page.evaluate(async () => {
      for (const image of document.images) image.loading = 'eager'
      await Promise.all([document.fonts.ready, ...[...document.images].map((image) => image.decode())])
    })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Explore courses' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(errors).toEqual([])
  })
}

test('the appointment guide maps each art tier and remembers the finish on reload', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Here for a manicure?' }).click()
  await expect(page).toHaveURL(/#appointments$/)
  const result = page.locator('.treatment-name')
  const art = page.getByLabel('Want nail art instead?')
  await expect(result).toHaveText('Biab Manicure')
  for (const [tier, name] of [
    ['some', 'Biab with Some Nail Art'],
    ['extra', 'Biab XXXTRA Nail Art'],
    ['full', 'Biab with Full Nail Art'],
  ]) {
    await art.selectOption(tier)
    await expect(result).toHaveText(name)
  }
  await page.getByRole('radio', { name: /with gel colour/i }).check()
  await expect(result).toHaveText('Biab with Gel Colour Over')
  await expect(art).toBeHidden()
  await page.reload()
  await expect(result).toHaveText('Biab with Gel Colour Over')
  await page.getByRole('radio', { name: /builder gel only/i }).check()
  await expect(result).toHaveText('Biab with Full Nail Art')
  await expect(page.getByRole('link', { name: 'Open BookSolo' })).toHaveAttribute('href', bookSolo)
})

test('a course enquiry can be copied and closed with the keyboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('./')
  const gel = page.getByRole('link', { name: 'Ask about Gel Polish' })
  await gel.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Ask about Gel Polish' })
  const draft = dialog.getByRole('textbox', { name: 'Your message draft' })
  await expect(draft).toHaveValue(/Gel Polish course/)
  await dialog.getByRole('button', { name: 'Copy draft' }).click()
  await expect(dialog.getByRole('status')).toContainText('Draft copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Gel Polish course')
  await expect(dialog.getByRole('link', { name: 'Open Instagram' })).toHaveAttribute('href', instagram)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(gel).toBeFocused()
  await page.getByRole('link', { name: 'Ask about E-File' }).click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Ask about E-File')
  await expect(page.getByRole('dialog', { name: 'Ask about E-File' }).getByRole('textbox')).toHaveValue(/E-File course/)
})

test('the draft stays selectable when clipboard access fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('Clipboard unavailable') } },
    })
  })
  await page.goto('./')
  await page.getByRole('link', { name: 'Ask about E-File' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Copy draft' }).click()
  const draft = dialog.getByRole('textbox')
  await expect(draft).toBeFocused()
  expect(await draft.evaluate((field) => field.selectionEnd - field.selectionStart)).toBe((await draft.inputValue()).length)
  await expect(dialog.getByRole('status')).toContainText('Use your device’s copy command')
  await dialog.getByRole('button', { name: 'Close enquiry' }).click()
  await expect(dialog).toBeHidden()
})

test('the motion replays and respects a change to reduced motion', async ({ page }) => {
  await page.goto('./')
  const replay = page.getByRole('button', { name: 'Replay the stroke' })
  const canvas = page.locator('.polish-canvas')
  await replay.click()
  await expect(canvas).toBeVisible()
  await expect(canvas).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(replay).toBeHidden()
  await expect(page.locator('.polish-image')).toBeVisible()
})

test.describe('static fallback', () => {
  test.use({ javaScriptEnabled: false })

  test('the course and booking links are available without scripts', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByRole('link', { name: 'Ask about E-File' })).toHaveAttribute('href', instagram)
    await expect(page.getByRole('link', { name: 'Open BookSolo' })).toHaveAttribute('href', bookSolo)
    await expect(page.getByText('Biab with Gel Colour Over', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Replay the stroke' })).toBeHidden()
  })
})

test('the page and enquiry dialog meet the automated accessibility checks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.addScriptTag({ path: axePath })
  const violations = () => page.evaluate(async () => (
    await window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
  ).violations.map((item) => ({ id: item.id, nodes: item.nodes.map((node) => node.target) })))
  expect(await violations()).toEqual([])
  await page.getByRole('link', { name: 'Ask about Gel Polish' }).click()
  expect(await violations()).toEqual([])
})

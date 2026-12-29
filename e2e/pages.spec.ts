import { expect, test } from '@playwright/test'

test('serves the app and its assets inside the Pages project path without a Kit server', async ({
  page,
  baseURL,
}) => {
  const failed: string[] = []
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  page.on('requestfailed', (request) => failed.push(request.url()))
  page.on('response', (response) => {
    if (response.status() >= 400) failed.push(response.url())
  })

  await page.goto('./')
  await expect(page.getByRole('heading', { name: '我的一天' })).toBeVisible()
  await page.getByRole('button', { name: '更换封面' }).click()
  await page.getByRole('radio', { name: '暮色降临' }).click()
  await expect(page.locator('.hero')).toHaveCSS('background-image', /lake\.svg#dusk/)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))

  expect(failed).toEqual([])
  expect(requests.filter((url) => !url.startsWith(baseURL!) || url.includes('/_fict/'))).toEqual([])
  for (const file of ['mark.svg', 'avatar.svg', 'lake.svg']) {
    expect(requests).toContain(new URL(file, baseURL).href)
  }
})

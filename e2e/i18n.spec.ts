import { expect, test } from '@playwright/test'
import { storageKey } from '../src/lib/storage'

test('defaults to English even in a Chinese browser and switches without losing drafts', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-29T10:05:00+08:00'))
  await page.goto('./')
  await expect(page.locator('h1')).toHaveText('My Day')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('Dayflow · My Lists')
  await expect(page.getByRole('combobox', { name: 'Language' })).toHaveValue('en')
  expect(await page.evaluate(() => localStorage.getItem('dayflow.language'))).toBeNull()
  const input = page.getByRole('textbox', { name: 'New task' })
  await expect(page.getByText('Review feedback on the new homepage')).toBeVisible()
  await expect(page.locator('#sidebar').getByTitle('Work', { exact: true })).toBeVisible()
  await input.fill('Call 李明')
  await input.press('Enter')
  await input.fill('Work in progress')
  const saved = await page.evaluate((key) => localStorage.getItem(key), storageKey)
  await page.getByRole('combobox', { name: 'Language' }).selectOption('zh-CN')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page).toHaveTitle('Dayflow · 我的清单')
  expect(await page.evaluate(() => localStorage.getItem('dayflow.language'))).toBe('zh-CN')
  await expect(page.locator('h1')).toHaveText('我的一天')
  await expect(page.getByRole('textbox', { name: '新任务' })).toHaveValue('Work in progress')
  await expect(page.getByText('整理新版首页的设计反馈')).toBeVisible()
  await expect(page.locator('#sidebar').getByTitle('工作', { exact: true })).toBeVisible()
  await expect(page.getByText('Call 李明', { exact: true })).toBeVisible()
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(saved)
  await page.reload()
  await expect(page.getByRole('combobox', { name: '语言' })).toHaveValue('zh-CN')
  await page.getByRole('combobox', { name: '语言' }).selectOption('en')
  await expect(page.getByTitle('Jump to date')).toContainText('Tue, Dec 29')
  expect(await page.evaluate(() => localStorage.getItem('dayflow.language'))).toBe('en')
  await page.getByTitle('Jump to date').click()
  await expect(page.getByRole('gridcell', { name: /Tuesday, December 29, 2026/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(page.locator('h1')).toHaveText('My Day')
  expect(await page.pageErrors()).toEqual([])
})

test('falls back to English for an unsupported saved locale until the user chooses a language', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('dayflow.language')) localStorage.setItem('dayflow.language', 'fr-CA')
  })
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('My Day')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  const languages = page.getByRole('combobox', { name: 'Language' })
  await expect(languages).toHaveValue('en')
  expect(await page.evaluate(() => localStorage.getItem('dayflow.language'))).toBe('fr-CA')
  await languages.selectOption('zh-CN')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('我的一天')
  expect(await page.pageErrors()).toEqual([])
})

test('mobile sidebar switches languages even with storage blocked', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Blocked')
      },
    })
  })
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('Local storage is unavailable')
  await page.getByRole('button', { name: 'Open sidebar' }).click()
  await page.getByRole('combobox', { name: 'Language' }).selectOption('zh-CN')
  await page.getByRole('button', { name: '关闭侧栏' }).click()
  await expect(page.locator('h1')).toHaveText('我的一天')
  await expect(page.getByRole('alert')).toContainText('本地存储不可用')
  expect(await page.pageErrors()).toEqual([])
})

test('keeps the Tomorrow shortcut readable across New Year on narrow screens', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T10:05:00+08:00'))
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./')
  const date = page.getByTitle('Set date and time')
  await date.click()
  await page.getByRole('button', { name: 'Tomorrow', exact: true }).click()
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(date).toHaveText('Tomorrow')
})

test('fits English editor and completed task actions on a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./')
  await page.getByText('Review feedback on the new homepage').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('button', { name: 'Open sidebar' }).click()
  await page.getByTitle('Completed', { exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Completed')
  await expect(page.getByRole('button', { name: 'Clear completed' })).toBeInViewport({ ratio: 1 })
  expect(await page.locator('h1').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
})

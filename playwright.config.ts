import { defineConfig } from '@playwright/test'

const production = process.env.TEST_PRODUCTION === '1'
const port = production ? 5194 : 5193
const baseURL = 'http://127.0.0.1:' + port

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL,
    headless: true,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: production ? 'node dist/index.js' : 'fict-kit dev --host 127.0.0.1 --port ' + port,
    env: { PORT: String(port), HOST: '127.0.0.1' },
    url: baseURL,
    reuseExistingServer: false,
  },
})

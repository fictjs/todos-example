import { defineConfig } from '@fictjs/i18n-tools'

export default defineConfig({
  sourceLocale: 'en',
  locales: ['en', 'zh-CN'],
  fallbackLocale: 'en',
  compiler: { emitJson: true, treeShaking: false },
  validation: { missingKeys: 'error', extraKeys: 'error', incompatibleArguments: 'error' },
})

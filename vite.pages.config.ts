import { fileURLToPath } from 'node:url'
import { fictKit } from '@fictjs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: fictKit(),
  resolve: {
    alias: {
      // Pages has no Kit server. Mount the single local-only route directly.
      'virtual:fict-kit/entry-client': fileURLToPath(new URL('./src/entry-pages.ts', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist/pages',
    // Keep third-party code cacheable across changes to the planner and its translations.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'vendor', test: /[\\/]node_modules[\\/]/ }],
        },
      },
    },
  },
})

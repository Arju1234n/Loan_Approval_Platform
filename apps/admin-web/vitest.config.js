import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const packagesDir = path.resolve(__dirname, '../../packages')

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@creditwise/shared-types': path.resolve(packagesDir, 'shared-types/src/index.js'),
      '@creditwise/shared-utils/api': path.resolve(packagesDir, 'shared-utils/src/apiClient.js'),
      '@creditwise/shared-utils/tokens.css': path.resolve(packagesDir, 'shared-utils/src/tokens.css'),
      '@creditwise/shared-utils/components.css': path.resolve(packagesDir, 'shared-utils/src/components.css'),
      '@creditwise/shared-utils': path.resolve(packagesDir, 'shared-utils/src/index.js'),
      '@creditwise/api-contracts': path.resolve(packagesDir, 'api-contracts/src/index.js'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/app/main.jsx', 'src/test/**'],
    },
  },
})

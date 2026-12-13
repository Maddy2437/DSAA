import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:3187',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'node dist/server/index.js',
    env: { PORT: '3187', OPENAI_API_KEY: '', TAVILY_API_KEY: '' },
    url: 'http://127.0.0.1:3187/api/health',
  },
})

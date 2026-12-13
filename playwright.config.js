import { defineConfig } from '@playwright/test'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const baseURL = process.env.KIM_DEMO_URL || 'http://127.0.0.1:4192/Kimberley-s-Nail-Academy/'

export default defineConfig({
  testDir: './tests',
  outputDir: join(tmpdir(), 'kimberley-academy-test-results'),
  use: { baseURL, launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
  workers: 2,
  webServer: process.env.KIM_DEMO_URL ? undefined : {
    command: 'node scripts/serve.mjs',
    url: baseURL,
    reuseExistingServer: false,
  },
})

import { defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    headless: true,
    baseURL: process.env.VITE_API_URL ? process.env.VITE_API_URL.replace('/api','') : 'http://localhost:5173',
  },
  testDir: 'tests/e2e'
});

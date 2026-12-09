import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Every page that should be deployed is listed here.
// Add a new page by creating e.g. about.html and adding it below.
export default defineConfig({
  // '/' works for a <username>.github.io repo or a custom domain.
  // For a project repo (github.com/<you>/portfolio) the deploy workflow sets BASE_PATH.
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  server: { port: 5174, open: true },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        about: resolve(import.meta.dirname, 'about.html'),
        work: resolve(import.meta.dirname, 'work.html'),
        feastly: resolve(import.meta.dirname, 'feastly.html'),
        consumerdirect: resolve(import.meta.dirname, 'consumerdirect.html'),
        awsCapstone: resolve(import.meta.dirname, 'aws-capstone.html'),
      },
    },
  },
})

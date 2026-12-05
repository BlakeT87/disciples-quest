import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Served at literaldad.com/disciples-quest during development.
  base: '/disciples-quest/',
  build: { outDir: 'dist/disciples-quest', emptyOutDir: true },
  plugins: [react(), tailwindcss()],
  test: { environment: 'node' },
})

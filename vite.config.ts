import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // Deux pages : le kit de l'équipe (index.html) et la répétition générale avec Pli (repetition.html).
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        repetition: resolve(import.meta.dirname, 'repetition.html'),
      },
    },
  },
})

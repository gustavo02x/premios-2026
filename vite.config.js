import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Genera un solo index.html con todo adentro: fácil de subir a cualquier hosting.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
})

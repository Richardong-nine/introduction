import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Run Vite from the tree project. Only publish the JS and CSS imported by main.tsx.
const app = resolve('src/App.tsx')
const album = '\0virtual:photos'

export default {
  publicDir: false,
  esbuild: { jsx: 'automatic' },
  plugins: [{
    name: 'portfolio-tree',
    resolveId(id) {
      if (id === 'virtual:photos') return album
    },
    load(id) {
      if (id === album) return 'export const originals = []; export default originals;'
    },
    enforce: 'pre',
    transform(code, id) {
      if (id !== app) return
      // Use the share version's opt-in camera behavior even over HTTPS.
      const initial = 'useState(!standalone)'
      if (!code.includes(initial)) this.error('Check the camera default before publishing this tree version.')
      return code.replace(initial, 'useState(false)')
    },
  }],
  build: {
    outDir: fileURLToPath(new URL('../christmas-tree/assets/', import.meta.url)),
    emptyOutDir: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: resolve('src/main.tsx'),
      output: { entryFileNames: 'tree.js', assetFileNames: 'tree.[ext]' },
    },
  },
}

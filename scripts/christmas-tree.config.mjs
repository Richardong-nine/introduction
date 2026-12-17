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
      // Adapt the public build without changing the desktop project.
      const edits = [
        [/import .* from "@mediapipe\/tasks-vision";/, ''],
        [/const standalone = window\.location\.protocol === 'file:';/, ''],
        [/\/\/ --- Gesture Controller ---[\s\S]*?(?=\/\/ --- App Entry ---)/, ''],
        [/const demoActive = useRef\(true\);[\s\S]*?(?=const preview = )/, ''],
        [/const \[debugMode, setDebugMode\] = useState\(false\);/, ''],
        [/rotationSpeed=\{rotationSpeed\}/, 'rotationSpeed={0}'],
        [/demoActive\.current = (true|false);/g, ''],
        [/\{useGestures && <GestureController .*?\/>\}/, ''],
        // The intro ends before assembly. Wait for the first completed star cascade.
        ["demo === 'opening' && opening.current >= intro", "demo === 'opening' && formedTime.current >= fallSeconds"],
        [/<svg width="15" height="15"[\s\S]*?<\/svg>\s*自动演示/, `
          <span className="journey-ring" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M6 3.8 16.5 10 6 16.2Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="journey-label">开启星光之旅</span>`],
        [/<button onClick=\{\(\) => useGestures[\s\S]*?Disperse[\s\S]*?<\/button>/, ''],
        [/\{\/\* UI - AI Status \*\/\}[\s\S]*?<\/div>/, `
          {demo === 'playing' && <span className="journey-burst" aria-hidden="true" />}`],
      ]
      for (const [pattern, replacement] of edits) {
        const next = code.replace(pattern, replacement)
        if (next === code) this.error(`Tree source changed. Check public controls: ${pattern}`)
        code = next
      }
      return code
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

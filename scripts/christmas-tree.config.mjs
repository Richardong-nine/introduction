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
        [/const standalone = [^;]+;/, ''],
        [/\/\/ --- Gesture Controller ---[\s\S]*?(?=\/\/ --- App Entry ---)/, ''],
        [/validText\(saved\) \? saved : '[A-Za-z0-9]{1,4}'/, "validText(saved) ? saved : 'DS'"],
        ['const demoActive = useRef(true);', ''],
        [/const handleGesture = useCallback\([\s\S]*?(?=const preview = )/, ''],
        [/const \[debugMode, setDebugMode\] = useState\(false\);/, ''],
        ['rotationSpeed={rotationSpeed}', 'rotationSpeed={0}'],
        [/demoActive\.current = (true|false);\s*/g, ''],
        [/\{useGestures && <GestureController .*?\/>\}/, ''],
        [/\{!playing && <div className="tree-controls">[\s\S]*?<\/div>\}/, ''],
        [/\{\/\* UI - AI Status \*\/\}[\s\S]*?<\/div>/, ''],
      ]
      for (const [pattern, replacement] of edits) {
        const matched = typeof pattern === 'string' ? code.includes(pattern) : code.search(pattern) !== -1
        if (!matched) this.error(`Tree source changed. Check public controls: ${pattern}`)
        code = code.replace(pattern, replacement)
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

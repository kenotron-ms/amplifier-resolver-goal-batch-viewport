import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  root: command === 'serve' ? 'dev' : '.',
  server: {
    allowedHosts: true, // Allow access from any hostname (dev tool)
    cors: true, // Allow cross-origin requests (viewport_override from :8090)
  },
  build: {
    outDir: resolve(import.meta.dirname, '../src/amplifier_resolver_goal_batch_viewport/dist'),
    emptyOutDir: true,
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.tsx'),
      formats: ['es'],
      fileName: () => 'viewport.js',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'ReactJSXRuntime',
          'react-dom/client': 'ReactDOMClient',
        },
      },
    },
  },
  test: {
    root: '.',
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
}))

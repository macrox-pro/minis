import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: true,
    minify: false,
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        'router-tanstack': resolve(import.meta.dirname, 'src/navigation/tanstack.tsx'),
        unibridge: resolve(import.meta.dirname, 'src/unibridge/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rolldownOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        /^@unibridge\//,
        'cn',
        /^cn\//,
        'tailwind-variants',
        /^tailwind-variants\//,
        /^@floating-ui\//,
        '@tanstack/react-router',
      ],
    },
  },
})

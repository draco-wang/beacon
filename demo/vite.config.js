import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const dir = path.dirname(fileURLToPath(import.meta.url))
const beacon = path.resolve(dir, '..')
const dep = (name) => path.resolve(dir, 'node_modules', name)

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [vue()],
  resolve: {
    alias: [
      { find: /^@\//, replacement: path.resolve(dir, 'src') + '/' },
      { find: /^@beacon\//, replacement: beacon + '/' },
      { find: /^vue$/, replacement: dep('vue') },
      { find: /^vue-router$/, replacement: dep('vue-router') },
      { find: /^pinia$/, replacement: dep('pinia') },
      { find: /^qrcode$/, replacement: dep('qrcode') },
    ],
  },
  server: {
    host: '127.0.0.1',
    port: 5199,
    strictPort: true,
    fs: { allow: [dir, beacon] },
  },
  preview: {
    host: '127.0.0.1',
    port: 5199,
    strictPort: true,
  },
})

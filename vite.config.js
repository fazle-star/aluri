import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { pageHead } from './src/seo.js'
import aluriAiDev from './aluri-ai-dev.js'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    aluriAiDev(),
    {
      name: 'aluri-page-head',
      transformIndexHtml(_, { filename }) {
        const { title, url, description, schema } = pageHead(
          normalizePath(filename).endsWith('/panduan/index.html'),
        )
        return [
          { tag: 'title', children: title },
          { tag: 'meta', attrs: { name: 'description', content: description } },
          { tag: 'link', attrs: { rel: 'canonical', href: url } },
          { tag: 'meta', attrs: { property: 'og:type', content: 'website' } },
          { tag: 'meta', attrs: { property: 'og:site_name', content: 'aluri' } },
          { tag: 'meta', attrs: { property: 'og:locale', content: 'id_ID' } },
          { tag: 'meta', attrs: { property: 'og:title', content: title } },
          { tag: 'meta', attrs: { property: 'og:description', content: description } },
          { tag: 'meta', attrs: { property: 'og:url', content: url } },
          {
            tag: 'script',
            attrs: { id: 'site-schema', type: 'application/ld+json' },
            children: schema,
          },
        ].map((tag) => ({ ...tag, injectTo: 'head' }))
      },
    },
  ],
  build: {
    assetsInlineLimit: 0,
    rollupOptions: { input: ['index.html', 'panduan/index.html'] },
  },
})

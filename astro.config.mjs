// https://astro.build/config
import {defineConfig} from 'astro/config'
import {loadEnv} from 'vite'
import sanity from '@sanity/astro'
import sitemap from '@astrojs/sitemap'

const {PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET} = loadEnv(
  process.env.NODE_ENV ?? 'development',
  process.cwd(),
  '',
)

if (!PUBLIC_SANITY_PROJECT_ID || !PUBLIC_SANITY_DATASET) {
  throw new Error(
    'Faltan PUBLIC_SANITY_PROJECT_ID y PUBLIC_SANITY_DATASET. Copia .env.example a .env y completa los valores.',
  )
}

export default defineConfig({
  site: 'https://latuerca.cl',
  integrations: [
    sanity({
      projectId: PUBLIC_SANITY_PROJECT_ID,
      dataset: PUBLIC_SANITY_DATASET,
      apiVersion: '2026-12-22',
      useCdn: false,
      injectTypes: true,
    }),
    sitemap(),
  ],
})

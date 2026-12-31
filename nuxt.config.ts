import { useNuxt } from '@nuxt/kit'
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  ssr: true,
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      meta: [{ name: 'color-scheme', content: 'light dark' }],
      script: [
        {
          tagPriority: 'critical',
          innerHTML: `(() => {
            const root = document.documentElement
            const system = matchMedia('(prefers-color-scheme: dark)')
            let preference = 'system'
            try { preference = localStorage.getItem('theme') || preference } catch {}
            function apply(value) {
              preference = value === 'light' || value === 'dark' ? value : 'system'
              root.dataset.theme = preference
              const dark = preference === 'system' ? system.matches : preference === 'dark'
              root.classList.toggle('dark', dark)
              root.classList.toggle('light', !dark)
            }
            apply(preference)
            system.addEventListener('change', () => apply(preference))
            window.addEventListener('theme-change', event => {
              apply(event.detail)
              try { localStorage.setItem('theme', preference) } catch {}
            })
          })()`,
        },
      ],
    },
  },
  css: ['@unocss/reset/tailwind.css', '~/styles/var.css'],
  nitro: {
    preset: 'cloudflare_pages',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
      wrangler: {
        name: 'blog',
        compatibility_flags: ['nodejs_compat'],
        d1_databases:
          process.env.CF_PAGES_BRANCH === 'main'
            ? [
                {
                  binding: 'DB',
                  database_name: 'blog',
                  database_id: '5039a396-4435-42c7-9f40-561e47984793',
                },
              ]
            : [],
      },
    },
    prerender: {
      routes: ['/', '/rss.xml'],
    },
  },
  modules: ['@unocss/nuxt', '@nuxthub/core', '@nuxt/content', '@nuxt/fonts', '@nuxt/image'],
  content: {
    build: {
      markdown: {
        highlight: {
          // Theme used in all color schemes.
          theme: {
            // Default theme (same as single string)
            default: 'github-light',
            // Theme used if `html.dark`
            dark: 'github-dark',
            // Theme used if `html.sepia`
            sepia: 'monokai',
          },
        },
      },
    },
  },
  hooks: {
    'modules:done': () => {
      const template = useNuxt().options.build.templates.find(
        item => item.filename === 'content/manifest.ts',
      )
      const collections = template?.options?.manifest?.collections as
        | { name: string; tableName: string }[]
        | undefined
      const info = collections?.find(collection => collection.name === 'info')
      if (!info || collections?.some(collection => collection.tableName === '_content_blogs')) {
        throw new Error('Cannot isolate Nuxt Content from legacy D1 tables')
      }
      info.tableName = '_content_writing_info'
    },
  },
  devtools: { enabled: true },
  hub: {},
  compatibilityDate: 'latest',
})

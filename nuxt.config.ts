import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  ssr: true,
  app: {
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
    prerender: {
      routes: ['/', '/rss.xml'],
    },
  },
  modules: [
    '@unocss/nuxt',
    '@nuxthub/core',
    '@nuxt/content',
    '@nuxtjs/google-fonts',
    '@nuxt/image',
  ],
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
  devtools: { enabled: true },
  hub: {},
  compatibilityDate: 'latest',
})

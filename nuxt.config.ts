import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  ssr: true,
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

import { fileURLToPath } from 'node:url'
import { prepareResumeAssets } from './scripts/resume-assets.mjs'

const resumes = prepareResumeAssets(fileURLToPath(new URL('.', import.meta.url)))

// https://nuxt.com/docs/api/configuration/nuxt-config
export default {
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    public: { resumeFiles: resumes.files },
  },
  modules: ['@nuxt/icon', '@nuxt/image'],
  css: ['~/assets/css/main.css'],
  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },
  vite: {
    optimizeDeps: {
      include: ['@inspira-ui/plugins'],
    },
  },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: {
        lang: 'ru',
      },
      favicon: '/favicon.ico',
      title: 'Ринат Ражапов — Middle Fullstack Developer',
      link: [
        // Inter — основной шрифт, JetBrains Mono — метки; @font-face в main.css.
        // Предзагружаем кириллицу и латиницу Inter — они нужны первому экрану
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/inter-cyrillic-wght-normal.woff2', crossorigin: '' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/inter-latin-wght-normal.woff2', crossorigin: '' },
      ],
      meta: [
        {
          name: 'theme-color',
          content: '#000000',
          media: '(prefers-color-scheme: light)',
        },
        {
          name: 'theme-color',
          content: '#000000',
          media: '(prefers-color-scheme: dark)',
        },
      ],
    },
  },
  nitro: {
    publicAssets: [{ dir: resumes.directory, baseURL: '/cv' }],
    routeRules: {
      '/projects': { redirect: '/' },
      '/concept': { redirect: '/' },
    },
    prerender: {
      crawlLinks: true,
      routes: ['/', '/projects/dli-deluxe-limo-italy', '/projects/eventner', '/projects/inspiritaly', '/projects/travel-2025', '/projects/silkway-rally-account', '/projects/parcelpoint'],
    },
  },
}

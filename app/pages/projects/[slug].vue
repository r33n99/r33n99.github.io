<script setup lang="ts">
import { computed, ref } from 'vue'
import PortfolioHeader from '~/components/PortfolioHeader.vue'

const route = useRoute()
const { language } = useLanguage()
const { getBySlug, projects } = useProjects()
const ru = computed(() => language.value === 'ru')
const menuOpen = ref(false)
const root = ref<HTMLElement>()
useReveal(root)
const slugParam = route.params.slug
const slug = typeof slugParam === 'string' ? slugParam : slugParam?.[0] ?? ''
const found = getBySlug(slug)
if (!found) throw createError({ statusCode: 404, statusMessage: 'Project not found' })
const entry = found
const title = computed(() => ru.value ? entry.titleRu : entry.titleEn)
const period = computed(() => ru.value ? entry.periodRu : entry.periodEn)
const intro = computed(() => ru.value ? entry.introRu : entry.introEn)
const description = computed(() => ru.value ? entry.descriptionRu : entry.descriptionEn)
const images = entry.previewImages?.length ? entry.previewImages : entry.previewImage ? [entry.previewImage] : []
const nextProject = projects[(projects.findIndex(project => project.slug === entry.slug) + 1) % projects.length]!

useHead(() => ({ htmlAttrs: { lang: language.value } }))
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogLocale: computed(() => ru.value ? 'ru_RU' : 'en_US'),
})
</script>

<template>
  <main ref="root" class="project-page">
    <div class="noir-glow" aria-hidden="true" />
    <div class="noir-grid" aria-hidden="true" />
    <a class="skip-link" href="#project-content">{{ ru ? 'Перейти к проекту' : 'Skip to project' }}</a>
    <PortfolioHeader @menu-change="menuOpen = $event" />
    <article id="project-content" class="page-width" :inert="menuOpen || undefined">
      <div class="project-breadcrumb">
        <NuxtLink to="/#other-projects">← {{ ru ? 'Все проекты' : 'All projects' }}</NuxtLink>
        <span>{{ period }}</span>
      </div>
      <header class="project-intro">
        <p v-if="entry.status === 'in-progress'" class="project-status">{{ ru ? 'В разработке' : 'In development' }}</p>
        <h1>{{ title }}</h1>
        <p class="intro-text">{{ intro }}</p>
        <div v-if="entry.websiteUrl || entry.codeUrl" class="project-actions">
          <a v-if="entry.websiteUrl" :href="entry.websiteUrl" target="_blank" rel="noreferrer" class="n-btn n-btn--primary">{{ ru ? (entry.previewLayout === 'mobile' ? 'Открыть приложение' : 'Открыть сайт') : (entry.previewLayout === 'mobile' ? 'Open app' : 'Visit website') }} <span class="arrow" aria-hidden="true">↗</span></a>
          <a v-if="entry.codeUrl" :href="entry.codeUrl" target="_blank" rel="noreferrer" class="n-btn n-btn--ghost">{{ ru ? 'Код проекта' : 'Source code' }} <span class="arrow" aria-hidden="true">↗</span></a>
        </div>
      </header>
      <div v-if="images.length" class="project-gallery" :class="{ 'mobile-gallery': entry.previewLayout === 'mobile' }">
        <figure v-for="(image, index) in images" :key="image" data-reveal :style="{ '--i': index }">
          <img :src="image" :alt="`${title} — ${ru ? 'экран' : 'screen'} ${index + 1}`" :loading="index === 0 ? 'eager' : 'lazy'" :fetchpriority="index === 0 ? 'high' : undefined">
        </figure>
      </div>
      <section class="project-details" data-reveal>
        <div class="project-about"><h2>{{ ru ? 'О проекте' : 'About the project' }}</h2><p>{{ description }}</p></div>
        <div class="project-stack"><h2>{{ ru ? 'Технологии' : 'Technologies' }}</h2><ul><li v-for="tag in entry.tags" :key="tag">{{ tag }}</li></ul></div>
      </section>
      <nav class="project-navigation" :aria-label="ru ? 'Другие проекты' : 'More projects'">
        <NuxtLink to="/#other-projects" class="all-projects">← {{ ru ? 'Ко всем проектам' : 'Back to all projects' }}</NuxtLink>
        <NuxtLink :to="`/projects/${nextProject.slug}`" class="next-project"><span>{{ ru ? 'Следующий проект' : 'Next project' }}</span><strong>{{ ru ? nextProject.titleRu : nextProject.titleEn }} <span aria-hidden="true">→</span></strong></NuxtLink>
      </nav>
    </article>
    <footer class="project-footer" :inert="menuOpen || undefined">
      <div class="page-width footer-card"><NuxtLink to="/#contact">{{ ru ? 'Обсудим вашу задачу.' : 'Let’s talk about your project.' }}</NuxtLink><a href="https://t.me/r33n_dev" target="_blank" rel="noreferrer">Telegram ↗</a></div>
    </footer>
  </main>
</template>

<style scoped>
.project-page { --header-height: 64px; position: relative; isolation: isolate; min-height: 100vh; padding-top: var(--header-height); background: var(--n-bg); color: var(--n-fg); font: 400 16px/1.55 var(--n-font); }
.project-page h1,.project-page h2,.project-page strong { font-family: var(--n-font); font-weight: 600; text-wrap: balance; }
.project-page a { color: inherit; text-decoration: none; }
.page-width { width: min(100% - 64px,1200px); margin-inline: auto; }
.skip-link { position: absolute; top: -100px; padding: 12px; background: var(--n-fg); color: #000; z-index: 99; border-radius: 8px; }.skip-link:focus { top: 12px; }#project-content { scroll-margin-top: calc(var(--header-height) + 20px); }
.project-breadcrumb { display: flex; justify-content: space-between; align-items: center; gap: 24px; padding-block: 36px 20px; font-size: 14px; color: var(--n-muted); animation: rise .8s var(--n-ease) both; }
.project-breadcrumb a { transition: color .25s; }.project-breadcrumb a:hover { color: var(--n-fg); }
.project-breadcrumb>span { font-family: var(--n-mono); font-size: 11.5px; color: var(--n-dim); }
.project-intro { padding-block: 24px 48px; max-width: 920px; }
.project-status { width: fit-content; margin-bottom: 18px; font-size: 12px; color: var(--n-accent); padding: 3px 10px; border: 1px solid var(--n-accent-soft); background: var(--n-accent-soft); border-radius: 999px; animation: rise .8s var(--n-ease) both; }
h1 { font-size: clamp(40px,6.5vw,80px); line-height: 1.02; letter-spacing: -.05em; overflow-wrap: anywhere; background: linear-gradient(180deg, #fff 30%, #a3a3a3); -webkit-background-clip: text; background-clip: text; color: transparent; animation: rise 1s var(--n-ease) .08s both; }
.intro-text { max-width: 62ch; margin-top: 22px; font-size: clamp(17px,1.8vw,20px); line-height: 1.6; color: var(--n-muted); animation: rise 1s var(--n-ease) .2s both; }
.project-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 30px; animation: rise 1s var(--n-ease) .32s both; }
.project-gallery { display: grid; gap: 16px; }
.project-gallery figure { margin: 0; overflow: hidden; padding: 8px; border: 1px solid var(--n-border); border-radius: var(--n-radius); background: var(--n-card); }
.project-gallery img { display: block; width: 100%; height: auto; border-radius: 9px; }
.mobile-gallery { display: flex; align-items: start; justify-content: center; gap: 20px; padding: 36px; border: 1px solid var(--n-border); border-radius: var(--n-radius); background: radial-gradient(ellipse 70% 60% at 50% 100%, #1b1b1b, #0a0a0a); }
.mobile-gallery figure { width: min(28%,300px); padding: 0; border: 0; background: none; }
.mobile-gallery img { border-radius: 14px; box-shadow: 0 16px 40px rgb(0 0 0 / .6); }
.project-details { display: grid; grid-template-columns: 1.6fr .8fr; gap: 72px; padding-block: 56px; margin-top: 56px; border-top: 1px solid var(--n-border); }
.project-details h2 { font-size: 13px; font-family: var(--n-mono) !important; font-weight: 400 !important; text-transform: uppercase; letter-spacing: .08em; color: var(--n-dim); margin-bottom: 18px; }
.project-about p { max-width: 68ch; font-size: 17px; line-height: 1.75; color: #d4d4d4; }
.project-stack ul { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; padding: 0; margin: 0; }
.project-stack li { height: 30px; display: inline-flex; align-items: center; padding: 0 12px; border: 1px solid var(--n-border); border-radius: 999px; background: rgb(255 255 255 / .025); font-size: 13px; color: #d4d4d4; }
.project-navigation { display: flex; align-items: center; justify-content: space-between; gap: 40px; border-top: 1px solid var(--n-border); padding-block: 32px 48px; }
.all-projects { font-size: 14px; color: var(--n-muted); transition: color .25s; }.all-projects:hover { color: var(--n-fg); }
.next-project { display: flex; flex-direction: column; align-items: end; gap: 6px; max-width: 60%; text-align: right; }
.next-project>span { font-size: 12px; color: var(--n-dim); font-family: var(--n-mono); }
.next-project strong { font-size: 22px; letter-spacing: -.03em; }
.next-project strong span { display: inline-block; transition: transform .45s var(--n-ease); }.next-project:hover strong span { transform: translateX(6px); }
.project-footer { padding-bottom: 32px; }
.footer-card { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 32px; border: 1px solid var(--n-border); border-radius: var(--n-radius); background: radial-gradient(ellipse 50% 120% at 0% 0%, oklch(.72 .15 228 / .12), transparent 70%), var(--n-elev); }
.footer-card a:first-child { font-size: clamp(22px,2.6vw,30px); font-weight: 600; letter-spacing: -.04em; }
.footer-card a:last-child { font-size: 14px; color: var(--n-muted); transition: color .25s; }.footer-card a:last-child:hover { color: var(--n-fg); }
@keyframes rise { from { opacity: 0; transform: translateY(14px); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
@media(max-width:800px) { .page-width { width: calc(100% - 40px); }.project-intro { padding-block: 8px 32px; }.project-details { gap: 36px; }.mobile-gallery { padding: 20px; gap: 14px; } }
@media(max-width:600px) { .project-breadcrumb { padding-block: 24px 12px; font-size: 13px; }.project-breadcrumb>span { font-size: 10px; text-align: right; }h1 { font-size: clamp(36px,10vw,56px); }.project-actions .n-btn { flex: 1 1 auto; }.project-details { grid-template-columns: 1fr; gap: 28px; padding-block: 32px; margin-top: 32px; }.project-about p { font-size: 16px; }.mobile-gallery { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; padding: 14px; }.mobile-gallery figure { width: 100%; }.project-navigation { align-items: start; flex-direction: column; gap: 24px; }.next-project { align-items: start; max-width: 100%; text-align: left; }.footer-card { flex-wrap: wrap; padding: 24px; } }
@media(prefers-reduced-motion:reduce) { .project-page *,.project-page *::before,.project-page *::after { transition: none !important; animation: none !important; } }
</style>

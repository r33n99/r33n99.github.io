<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import PortfolioHeader from '~/components/PortfolioHeader.vue'
import { stackIcons } from '~/utils/stackIcons'

const { projects, getBySlug } = useProjects()
const { language } = useLanguage()
const ru = computed(() => language.value === 'ru')
const config = useRuntimeConfig()
const resumeUrl = computed(() => config.public.resumeFiles[language.value])
const resumeDownload = computed(() => resumeUrl.value.split('/').pop())
let downloadSequence = 0
function prepareResumeDownload(event: MouseEvent) {
  // Keep the native user gesture; a fresh URL avoids reusing a previous download.
  const link = event.currentTarget as HTMLAnchorElement
  const url = new URL(resumeUrl.value, window.location.origin)
  url.searchParams.set('download', `${Date.now()}-${++downloadSequence}`)
  link.href = url.href
}
const selectedSlugs = ['tomiko', 'samokettik', 'asset-review', 'payout-reconciliation', 'taskflow', 'fintrack', 'florist-studio', 'vdvoem', 'smenaos', 'dli-deluxe-limo-italy', 'eventner', 'inspiritaly']
const selected = selectedSlugs.flatMap(slug => getBySlug(slug) ?? [])
const highlightedOtherSlugs = ['zefira', '2gis-lead-crm', 'figma-2-vue']
const otherProjects = [
  ...highlightedOtherSlugs.flatMap(slug => getBySlug(slug) ?? []),
  ...projects.filter(project => !selectedSlugs.includes(project.slug) && !highlightedOtherSlugs.includes(project.slug)),
]
const root = ref<HTMLElement>()
const menuOpen = ref(false)
const reduced = ref(false)
const name = computed(() => ru.value ? ['Ринат', 'Ражапов'] : ['Rinat', 'Razhapov'])
const skillGroups = [
  { label: ['Frontend', 'Frontend'], items: ['React', 'Next.js', 'TypeScript', 'App Router / SSR', 'TanStack Query', 'React Hook Form'] },
  { label: ['Backend и данные', 'Backend and data'], items: ['Node.js', 'NestJS', 'PostgreSQL', 'REST API', 'Prisma', 'Drizzle ORM', 'Fastify', 'Express', 'Supabase / RLS', 'WebSocket', 'Zod'] },
  { label: ['Мобильная разработка и интеграции', 'Mobile development and integrations'], items: ['Android', 'Capacitor', 'Stripe', 'Zoho CRM', 'WhatsApp / Green API', 'Gemini API'] },
  { label: ['Дополнительные технологии', 'Additional technologies'], items: ['Vue', 'Nuxt', 'Vitest', 'Playwright', 'Docker', 'CI/CD'] },
]
const jobs = [
  { company: 'Tomiko × JOSEI', role: 'Fullstack Developer', date: ['2026 · проект на заказ', '2026 · commissioned project'], description: ['Спроектировал монорепозиторий для публичного сайта на Next.js, React-админки и REST API на NestJS. Реализовал модель каталога в PostgreSQL, авторизацию администраторов и обновление кэша сайта после правок в админке.', 'Designed a monorepo for a Next.js public site, a React admin panel and a NestJS REST API. Implemented the PostgreSQL catalog model, admin authentication and site cache revalidation after content edits.'] },
  { company: 'TrustyOne', role: 'Fullstack Developer', date: ['Апрель 2024 — февраль 2026', 'April 2024 — February 2026'], description: ['Разрабатывал интерфейсы на React и проектировал архитектуру приложений TravelTech и EventTech. Реализовал многошаговое бронирование и динамический расчёт стоимости. Согласовывал API-контракты с backend-командой, подключал оплату Stripe и передачу данных в Zoho CRM. Настраивал тестирование и CI/CD.', 'Built React interfaces and designed application architecture for TravelTech and EventTech projects. Implemented multi-step booking and dynamic pricing. Defined API contracts with the backend team and integrated Stripe payments and data flows to Zoho CRM. Set up testing and CI/CD.'] },
  { company: 'Paleo Studio', role: 'Fullstack Developer', date: ['Ноябрь 2022 — январь 2024', 'November 2022 — January 2024'], description: ['Разрабатывал клиентские приложения на Vue и работал над серверной частью на Node.js. В ParcelPoint реализовал панели операторов для управления статусами отправлений, формы и валидацию. В личном кабинете Silkway Rally разработал интерфейсы для разных ролей, таблицы и графики на Vue и Vuetify.', 'Built Vue applications and worked on server-side features with Node.js. Developed ParcelPoint operator dashboards for shipment status management, forms and validation. Built role-based views, tables and charts for the Silkway Rally account portal using Vue and Vuetify.'] },
  { company: 'Freelance', role: 'Frontend Developer', date: ['Июнь 2021 — август 2022', 'June 2021 — August 2022'], description: ['Разрабатывал приложения на React, Next.js и TypeScript. Настраивал SSR, маршрутизацию и формы с валидацией, интегрировал REST API и управлял состоянием данных в интерфейсе.', 'Built applications with React, Next.js and TypeScript. Set up SSR, routing and form validation, integrated REST APIs and managed client-side data state.'] },
]
// Позиции плавающих плашек стека вокруг заголовка: x/y в % от hero, rot — наклон,
// fx/fy — откуда «вылетает» плашка при появлении (из центра)
const marks = stackIcons.map((icon, index) => ({
  ...icon,
  ...[
    { x: 9, y: 22, rot: -8, fx: '220px', fy: '120px' },
    { x: 84, y: 14, rot: 6, fx: '-220px', fy: '160px' },
    { x: 4, y: 62, rot: 7, fx: '260px', fy: '-40px' },
    { x: 90, y: 52, rot: -6, fx: '-260px', fy: '0px' },
    { x: 15, y: 86, rot: 5, fx: '200px', fy: '-160px' },
    { x: 80, y: 84, rot: -9, fx: '-200px', fy: '-160px' },
  ][index]!,
}))
const marqueeItems = [...new Set(skillGroups.flatMap(group => group.items))]
let dispose = () => {}
// Подсветка карточки под курсором: координаты в CSS-переменных --mx/--my
function spotlight(event: PointerEvent) {
  if (reduced.value || event.pointerType !== 'mouse') return
  const el = event.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  el.style.setProperty('--my', `${event.clientY - rect.top}px`)
}
// Лёгкий параллакс плашек стека за курсором
function parallax(event: PointerEvent) {
  if (reduced.value || event.pointerType !== 'mouse') return
  const el = event.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--px', `${((event.clientX - rect.left) / rect.width - .5) * 2}`)
  el.style.setProperty('--py', `${((event.clientY - rect.top) / rect.height - .5) * 2}`)
}
useReveal(root)
onMounted(() => {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  const updatePreference = () => { reduced.value = media.matches }
  updatePreference()
  media.addEventListener('change', updatePreference)
  dispose = () => { media.removeEventListener('change', updatePreference) }
})
onBeforeUnmount(() => dispose())
const title = computed(() => `${name.value.join(' ')} — Middle Fullstack Developer`)
const description = computed(() => ru.value
  ? 'Ринат Ражапов, Middle Fullstack Developer из Бишкека. React, Next.js, TypeScript, Node.js, NestJS и PostgreSQL. Коммерческие проекты, мобильная разработка и резюме.'
  : 'Rinat Razhapov, Middle Fullstack Developer based in Bishkek. React, Next.js, TypeScript, Node.js, NestJS and PostgreSQL. Commercial projects, mobile development and résumé.')
const canonicalUrl = 'https://r33n99.github.io/'
useHead({ link: [{ rel: 'canonical', href: canonicalUrl }] })
useSeoMeta({
  title, description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogUrl: canonicalUrl,
  ogLocale: computed(() => ru.value ? 'ru_RU' : 'en_US'),
  twitterCard: 'summary',
  twitterTitle: title,
  twitterDescription: description,
})
</script>

<template>
  <main ref="root" class="portfolio" :class="{ 'reduce-motion': reduced, 'menu-open': menuOpen }">
    <a class="skip-link" href="#projects">{{ ru ? 'Перейти к проектам' : 'Skip to projects' }}</a>
    <PortfolioHeader @menu-change="menuOpen = $event" />
    <div class="noir-glow" aria-hidden="true" />
    <div class="noir-grid" aria-hidden="true" />

    <section class="hero" :inert="menuOpen || undefined" @pointermove="parallax">
      <div class="marks" aria-hidden="true">
        <span v-for="(mark, index) in marks" :key="mark.name" class="mark" :style="{ left: `${mark.x}%`, top: `${mark.y}%`, '--rot': `${mark.rot}deg`, '--fx': mark.fx, '--fy': mark.fy, '--d': `${450 + index * 90}ms`, '--depth': `${(index % 3) + 1}` }" :title="mark.name">
          <svg viewBox="0 0 24 24" v-html="mark.body" />
        </span>
      </div>
      <div class="hero-copy page-width">
        <div class="hero-badge">
          <img src="/images/avatar.png" :alt="ru ? 'Мой портрет' : 'My portrait'" width="1086" height="1448" fetchpriority="high">
          <span>Middle Fullstack Developer · {{ ru ? 'Бишкек' : 'Bishkek' }}</span>
        </div>
        <h1 :key="language" :aria-label="name.join(' ')">
          <span v-for="(line, row) in name" :key="line" class="name-line" aria-hidden="true"><span v-for="(letter, index) in line" :key="index" class="letter" :style="{ '--delay': `${120 + row * 140 + index * 32}ms` }">{{ letter }}</span></span>
        </h1>
        <p class="hero-description">{{ ru ? 'Разрабатываю приложения от интерфейса до базы данных. Мой основной стек — React, Next.js, TypeScript, Node.js, NestJS и PostgreSQL.' : 'I build applications from the UI to the database. My core stack is React, Next.js, TypeScript, Node.js, NestJS and PostgreSQL.' }}</p>
        <div class="hero-actions">
          <a href="https://t.me/r33n_dev" target="_blank" rel="noreferrer" class="n-btn n-btn--primary">{{ ru ? 'Написать в Telegram' : 'Get in touch on Telegram' }} <span class="arrow" aria-hidden="true">↗</span></a>
          <a :href="resumeUrl" :download="resumeDownload" target="_blank" rel="noopener" class="n-btn n-btn--ghost" @click="prepareResumeDownload">{{ ru ? 'Скачать резюме' : 'Download résumé' }} <span class="pdf">PDF</span></a>
        </div>
        <p class="hero-facts">{{ ru ? '4+ года опыта · Удалённо / гибрид либо офис в городе Бишкек' : '4+ years of experience · Remote / hybrid or office-based in Bishkek' }}</p>
      </div>
    </section>

    <div class="marquee" aria-hidden="true">
      <div class="marquee-track"><span v-for="(item, index) in [...marqueeItems, ...marqueeItems]" :key="index" class="n-chip">{{ item }}</span></div>
    </div>

    <section id="projects" class="work page-width" :inert="menuOpen || undefined">
      <div class="section-heading" data-reveal><h2>{{ ru ? 'Избранные проекты' : 'Selected projects' }}</h2><p>{{ ru ? 'Fullstack · Мобильные приложения · Автоматизация' : 'Fullstack · Mobile apps · Automation' }}</p></div>
      <div class="project-grid">
        <article v-for="(project, index) in selected" :key="project.slug" class="project" data-reveal :style="{ '--i': index % 2 }" @pointermove="spotlight">
          <NuxtLink class="project-preview" :class="{ 'has-mobile-screens': project.previewLayout === 'mobile' }" :to="`/projects/${project.slug}`" :aria-label="`${ru ? 'Открыть' : 'View'} ${ru ? project.titleRu : project.titleEn}`">
            <div v-if="project.previewLayout === 'mobile'" class="mobile-preview"><img v-for="(shot, i) in project.previewImages?.slice(0, 2)" :key="shot" :src="shot" :alt="`${ru ? project.titleRu : project.titleEn} — ${i === 0 ? (ru ? 'Главная' : 'Home') : (ru ? 'Напоминания' : 'Reminders')}`" loading="lazy"></div>
            <img v-else :src="project.previewImage" :alt="ru ? project.titleRu : project.titleEn" loading="lazy">
          </NuxtLink>
          <div class="project-body">
            <div class="project-heading"><h3><NuxtLink :to="`/projects/${project.slug}`">{{ ru ? project.titleRu : project.titleEn }}</NuxtLink></h3><span v-if="project.status === 'in-progress'" class="project-status">{{ ru ? 'В разработке' : 'In development' }}</span><span class="project-period">{{ ru ? project.periodRu : project.periodEn }}</span></div>
            <p class="project-description">{{ ru ? project.introRu : project.introEn }}</p>
            <ul class="project-meta"><li v-for="tag in project.tags" :key="tag">{{ tag }}</li></ul>
            <div class="project-actions"><a v-if="project.websiteUrl" class="n-btn n-btn--ghost" :href="project.websiteUrl" target="_blank" rel="noreferrer">{{ ru ? (project.previewLayout === 'mobile' ? 'Открыть приложение' : 'Открыть сайт') : (project.previewLayout === 'mobile' ? 'Open app' : 'Visit website') }} <span class="arrow" aria-hidden="true">↗</span></a><NuxtLink v-else class="n-btn n-btn--ghost" :to="`/projects/${project.slug}`">{{ ru ? 'О проекте' : 'About the project' }} <span class="arrow" aria-hidden="true">→</span></NuxtLink><a v-if="project.codeUrl" class="text-link" :href="project.codeUrl" target="_blank" rel="noreferrer">{{ ru ? 'Код проекта' : 'Source code' }}</a></div>
          </div>
        </article>
      </div>
    </section>
    <section id="other-projects" class="more-work page-width" :inert="menuOpen || undefined">
        <div class="section-heading" data-reveal><h2>{{ ru ? 'Другие работы' : 'More work' }}</h2><p>{{ ru ? 'Интеграции ИИ, инструменты и сайты' : 'AI integrations, tools and websites' }}</p></div>
        <div class="other-projects" data-reveal><NuxtLink v-for="project in otherProjects" :key="project.slug" :to="`/projects/${project.slug}`"><span class="other-title">{{ ru ? project.titleRu : project.titleEn }}</span><span class="other-category">{{ project.tags.slice(0, 2).join(' / ') }}</span><span class="other-arrow" aria-hidden="true">→</span></NuxtLink></div>
    </section>

    <section id="experience" class="experience page-width" :inert="menuOpen || undefined">
      <div class="section-heading" data-reveal><h2>{{ ru ? 'Опыт работы' : 'Experience' }}</h2><a :href="resumeUrl" :download="resumeDownload" target="_blank" rel="noopener" class="text-link" @click="prepareResumeDownload">{{ ru ? 'Полное резюме' : 'Full résumé' }} <span class="pdf">PDF</span></a></div>
      <ol class="timeline">
        <li v-for="(job, index) in jobs" :key="job.company" class="job" data-reveal :style="{ '--i': index }">
          <div><h3>{{ job.company }}</h3><p class="job-role">{{ job.role }}</p></div>
          <p class="job-description">{{ job.description[ru ? 0 : 1] }}</p>
          <p class="job-date">{{ job.date[ru ? 0 : 1] }}</p>
        </li>
      </ol>
    </section>
    <section id="stack" class="skills page-width" :inert="menuOpen || undefined">
      <div class="section-heading" data-reveal><h2>{{ ru ? 'Технологии и инструменты' : 'Technologies and tools' }}</h2></div>
      <div class="skill-grid"><article v-for="(group, index) in skillGroups" :key="group.label[0]" data-reveal :style="{ '--i': index }" @pointermove="spotlight"><h3>{{ group.label[ru ? 0 : 1] }}</h3><ul><li v-for="item in group.items" :key="item" class="n-chip">{{ item }}</li></ul></article></div>
    </section>

    <footer id="contact" class="contact" :inert="menuOpen || undefined">
      <div class="page-width">
        <div class="contact-card" data-reveal @pointermove="spotlight">
          <p class="eyebrow">{{ ru ? 'Контакт' : 'Contact' }}</p>
          <h2>{{ ru ? 'Обсудим вашу задачу.' : 'Let’s talk about your project.' }}</h2>
          <a href="mailto:rinni499@gmail.com" class="contact-email">rinni499@gmail.com</a>
          <div class="contact-links"><a class="n-btn n-btn--primary" href="https://t.me/r33n_dev" target="_blank" rel="noreferrer">Telegram <span class="arrow" aria-hidden="true">↗</span></a><a class="n-btn n-btn--ghost" href="https://github.com/r33n99" target="_blank" rel="noreferrer">GitHub</a><a class="n-btn n-btn--ghost" href="https://gitlab.com/r33n99" target="_blank" rel="noreferrer">GitLab</a><a class="n-btn n-btn--ghost" :href="resumeUrl" :download="resumeDownload" target="_blank" rel="noopener" @click="prepareResumeDownload">{{ ru ? 'Резюме / PDF' : 'Résumé / PDF' }}</a></div>
        </div>
      </div>
      <div class="page-width colophon"><span>r33n<i>.</i></span><span>{{ ru ? 'Удалённо / гибрид либо офис в городе Бишкек' : 'Remote / hybrid or office-based in Bishkek' }}</span><a href="#">{{ ru ? 'Наверх' : 'Back to top' }} ↑</a></div>
    </footer>
  </main>
</template>

<style scoped>
.portfolio { --header-height: 64px; position: relative; isolation: isolate; padding-top: var(--header-height); background: var(--n-bg); color: var(--n-fg); font: 400 16px/1.55 var(--n-font); }
.portfolio h1,.portfolio h2,.portfolio h3 { font-family: var(--n-font); font-weight: 600; text-wrap: balance; }
.portfolio a { color: inherit; text-decoration: none; }
.portfolio button { font: inherit; cursor: pointer; }
.page-width { width: min(100% - 64px,1200px); margin-inline: auto; }
.skip-link { position: absolute; top: -100px; padding: 12px; background: var(--n-fg); color: #000; z-index: 99; border-radius: 8px; }.skip-link:focus { top: 12px; }
.portfolio section[id], .portfolio footer[id] { scroll-margin-top: calc(var(--header-height) + 24px); }
.pdf { font-family: var(--n-mono); font-size: 10.5px; padding: 2px 6px; border-radius: 5px; background: rgb(255 255 255 / .08); color: var(--n-muted); }
.text-link { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; color: var(--n-muted) !important; font-size: 14px; transition: color .25s; }.text-link:hover { color: var(--n-fg) !important; }

/* ── Hero ── */
.hero { position: relative; min-height: min(calc(100svh - var(--header-height)), 860px); display: grid; place-items: center; padding-block: 72px 56px; --px: 0; --py: 0; }
.hero-copy { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; text-align: center; }
.hero-badge { display: inline-flex; align-items: center; gap: 10px; padding: 5px 14px 5px 5px; border: 1px solid var(--n-border-strong); border-radius: 999px; background: rgb(255 255 255 / .03); font-size: 13px; color: var(--n-muted); animation: rise .9s var(--n-ease) both; }
.hero-badge img { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; object-position: 50% 22%; }
h1 { margin-block: 28px 22px; font-size: clamp(56px,9vw,112px); line-height: .98; letter-spacing: -.05em; font-weight: 650 !important; }
.name-line { display: block; padding-bottom: .06em; }
.letter { display: inline-block; animation: letter-in 1s var(--n-ease) var(--delay) both; background: linear-gradient(180deg, #fff 30%, #a3a3a3); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hero-description { max-width: 54ch; font-size: clamp(17px,1.6vw,19px); line-height: 1.6; color: var(--n-muted); animation: rise 1s var(--n-ease) .55s both; }
.hero-actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; margin-top: 32px; animation: rise 1s var(--n-ease) .68s both; }
.hero-facts { margin-top: 22px; color: var(--n-dim); font-size: 13px; animation: rise 1s var(--n-ease) .8s both; }
.marks { position: absolute; inset: 0; pointer-events: none; }
.mark { position: absolute; display: grid; place-items: center; width: 62px; height: 62px; margin: -31px 0 0 -31px; border: 1px solid var(--n-border-strong); border-radius: 16px; background: linear-gradient(160deg, #161616, #080808); box-shadow: 0 10px 40px -12px rgb(0 0 0 / .9), inset 0 1px 0 rgb(255 255 255 / .06); color: #d4d4d4; translate: calc(var(--px) * var(--depth) * -6px) calc(var(--py) * var(--depth) * -6px); transition: translate 1.2s var(--n-ease); animation: mark-in 1.2s var(--n-ease) var(--d) both, float 7s ease-in-out calc(var(--d) + 1.2s) infinite; }
.mark svg { width: 26px; height: 26px; }
.mark:nth-child(even) { animation-duration: 1.2s, 8.5s; }

/* ── Marquee ── */
.marquee { overflow: hidden; padding-block: 8px 72px; mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
.marquee-track { display: flex; gap: 10px; width: max-content; animation: marquee 48s linear infinite; }
.marquee:hover .marquee-track { animation-play-state: paused; }

/* ── Sections ── */
.work,.more-work,.experience,.skills { padding-block: 72px; border-top: 1px solid var(--n-border); }
.section-heading { display: flex; justify-content: space-between; align-items: end; flex-wrap: wrap; gap: 12px 30px; margin-bottom: 36px; }
.section-heading h2 { font-size: clamp(30px,3.6vw,44px); line-height: 1.1; letter-spacing: -.04em; }
.section-heading>p { font-size: 14px; color: var(--n-dim); }

/* Карточки: волосяная граница + пятно света под курсором */
.project,.skill-grid article,.contact-card { position: relative; border: 1px solid var(--n-border); border-radius: var(--n-radius); background: var(--n-card); transition: border-color .4s var(--n-ease), transform .5s var(--n-ease), opacity .9s var(--n-ease), filter .9s var(--n-ease); }
.project::before,.skill-grid article::before,.contact-card::before { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .4s; background: radial-gradient(420px circle at var(--mx,50%) var(--my,50%), rgb(255 255 255 / .06), transparent 60%); }
.project:hover,.skill-grid article:hover { border-color: var(--n-border-strong); }
.project:hover::before,.skill-grid article:hover::before,.contact-card:hover::before { opacity: 1; }

.project-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.project { min-width: 0; display: flex; flex-direction: column; padding: 8px; }
.project-preview { display: block; position: relative; overflow: hidden; aspect-ratio: 1.75; background: #141414; border-radius: 9px; border: 1px solid rgb(255 255 255 / .05); }
.project-preview img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; transition: transform 1.1s var(--n-ease), filter .6s; filter: saturate(.9) brightness(.92); }
.project:hover .project-preview img { transform: scale(1.035); filter: none; }
.mobile-preview { display: flex; justify-content: center; align-items: center; gap: 20px; height: 100%; padding: 18px; background: radial-gradient(circle at 50% 120%, #1d1d1d, #0d0d0d); }
.mobile-preview img { width: auto !important; height: 100% !important; aspect-ratio: 390 / 844; object-fit: cover; border-radius: 10px; box-shadow: 0 10px 30px rgb(0 0 0 / .6); }
.project-body { display: flex; flex-direction: column; flex: 1; padding: 18px 14px 10px; }
.project-heading { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 12px; }
.project-heading h3 { font-size: 21px; line-height: 1.25; letter-spacing: -.025em; margin-right: auto; }
.project-heading h3 a::after { content: ''; position: absolute; inset: 0; border-radius: var(--n-radius); }
.project-status { font-size: 11.5px; color: var(--n-accent); padding: 2px 9px; border: 1px solid var(--n-accent-soft); background: var(--n-accent-soft); border-radius: 999px; }
.project-period { flex-shrink: 0; font-family: var(--n-mono); font-size: 11px; color: var(--n-dim); }
.project-description { margin-top: 10px; font-size: 15px; color: var(--n-muted); }
.project-meta { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 14px 0 0; padding: 0; list-style: none; font-family: var(--n-mono); font-size: 11.5px; color: var(--n-dim); }
.project-actions { position: relative; z-index: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-top: auto; padding-top: 18px; }
.project-actions .n-btn { min-height: 40px; font-size: 13.5px; padding: 0 15px; }

.other-projects { display: grid; grid-template-columns: 1fr 1fr; gap: 0 32px; }
.other-projects a { display: grid; grid-template-columns: 1fr auto auto; align-items: baseline; gap: 6px 16px; padding-block: 16px; border-top: 1px solid var(--n-border); font-size: 15px; transition: color .25s; }
.other-title { transition: transform .45s var(--n-ease); }
.other-category { font-family: var(--n-mono); font-size: 11px; color: var(--n-dim); }
.other-arrow { color: var(--n-dim); transition: transform .45s var(--n-ease), color .25s; }
.other-projects a:hover .other-title { transform: translateX(6px); }
.other-projects a:hover .other-arrow { transform: translateX(4px); color: var(--n-fg); }

.timeline { list-style: none; margin: 0; padding: 0; }
.job { position: relative; display: grid; grid-template-columns: .8fr 1.6fr .6fr; gap: 40px; padding-block: 28px; border-top: 1px solid var(--n-border); }
.job h3 { font-size: 21px; letter-spacing: -.025em; }
.job-role { font-size: 13px; color: var(--n-dim); margin-top: 4px; }
.job-description { font-size: 15px; color: var(--n-muted); }
.job-date { font-family: var(--n-mono); font-size: 11.5px; line-height: 1.8; color: var(--n-dim); text-align: right; }

.skill-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.skill-grid article { padding: 26px; }
.skill-grid h3 { font-size: 18px; letter-spacing: -.02em; }
.skill-grid ul { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; list-style: none; padding: 0; }
.skill-grid .n-chip { color: #d4d4d4; }

/* ── Contact ── */
.contact { padding-top: 24px; }
.contact-card { overflow: hidden; display: flex; flex-direction: column; align-items: center; text-align: center; padding: clamp(48px,7vw,96px) 24px; background: radial-gradient(ellipse 60% 80% at 50% 0%, oklch(.72 .15 228 / .14), transparent 70%), var(--n-elev); }
.eyebrow { font-family: var(--n-mono); font-size: 12px; color: var(--n-dim); letter-spacing: .08em; text-transform: uppercase; }
.contact h2 { font-size: clamp(34px,5vw,60px); line-height: 1.05; letter-spacing: -.045em; margin-block: 16px 18px; }
.contact-email { font-size: clamp(17px,2vw,22px); color: var(--n-muted) !important; transition: color .25s; }.contact-email:hover { color: var(--n-fg) !important; }
.contact-links { position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 32px; }
.colophon { display: flex; justify-content: space-between; gap: 20px; padding-block: 28px 32px; font-size: 12.5px; color: var(--n-dim); }.colophon i { font-style: normal; color: var(--n-accent); }.colophon a:hover { color: var(--n-fg); }

@keyframes letter-in { from { opacity: 0; transform: translateY(.35em); filter: blur(10px); } to { opacity: 1; transform: none; filter: blur(0); } }
@keyframes rise { from { opacity: 0; transform: translateY(14px); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
@keyframes mark-in { from { opacity: 0; transform: translate(var(--fx), var(--fy)) rotate(calc(var(--rot) + 24deg)) scale(.6); } to { opacity: 1; transform: rotate(var(--rot)); } }
@keyframes float { 0%,100% { transform: rotate(var(--rot)) translateY(0); } 50% { transform: rotate(var(--rot)) translateY(-10px); } }
@keyframes marquee { to { transform: translateX(-50%); } }

@media(max-width:1000px) { .mark { width: 52px; height: 52px; margin: -26px 0 0 -26px; border-radius: 14px; }.mark svg { width: 22px; height: 22px; }.job { grid-template-columns: .8fr 1.6fr; gap: 10px 30px; }.job-date { grid-column: 2; text-align: left; } }
@media(max-width:800px) { .page-width { width: calc(100% - 40px); }.mark:nth-child(n+3) { display: none; }.mark:nth-child(1) { left: 12% !important; top: 8% !important; }.mark:nth-child(2) { left: 88% !important; top: 8% !important; }.project-grid,.skill-grid,.other-projects { grid-template-columns: 1fr; }.work,.more-work,.experience,.skills { padding-block: 52px; } }
@media(max-width:600px) { .hero { padding-block: 96px 40px; min-height: auto; }.mark { width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 12px; }.mark svg { width: 19px; height: 19px; }.mark:nth-child(1) { left: 14% !important; top: 46px !important; }.mark:nth-child(2) { left: 86% !important; top: 46px !important; }.hero-description { font-size: 16px; }.hero-actions { flex-direction: column; align-items: stretch; width: 100%; }.marquee { padding-bottom: 48px; }.section-heading { margin-bottom: 24px; }.project-heading h3 { font-size: 19px; }.job { grid-template-columns: 1fr; gap: 10px; padding-block: 22px; }.job-date { grid-column: 1; }.skill-grid article { padding: 20px; }.contact-links .n-btn { flex: 1 1 40%; }.colophon { flex-wrap: wrap; gap: 10px 20px; }.colophon>span:nth-child(2) { display: none; } }
.reduce-motion *,.reduce-motion *::before,.reduce-motion *::after { animation: none !important; transition: none !important; }
@media(prefers-reduced-motion:reduce) { .portfolio *,.portfolio *::before,.portfolio *::after { animation: none !important; transition: none !important; } }
</style>

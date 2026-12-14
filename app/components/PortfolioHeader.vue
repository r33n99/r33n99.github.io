<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const emit = defineEmits<{ 'menu-change': [open: boolean] }>()
const { language, toggleLanguage } = useLanguage()
const ru = computed(() => language.value === 'ru')
const route = useRoute()
const menuOpen = ref(false)
const scrolled = ref(false)
const menuButton = ref<HTMLButtonElement>()
const mobileMenu = ref<HTMLElement>()
let savedOverflow = ''
const links = computed(() => [
  { href: '/#projects', label: ru.value ? 'Проекты' : 'Projects' },
  { href: '/#experience', label: ru.value ? 'Опыт' : 'Experience' },
  { href: '/#other-projects', label: ru.value ? 'Другие работы' : 'More work' },
  { href: '/#contact', label: ru.value ? 'Связаться' : 'Contact' },
])

function closeMenu() { menuOpen.value = false }
function trapMenuFocus(event: KeyboardEvent) {
  if (!menuOpen.value || event.key !== 'Tab') return
  const elements = [menuButton.value, ...Array.from(mobileMenu.value?.querySelectorAll<HTMLAnchorElement>('a') ?? [])].filter(Boolean) as HTMLElement[]
  const first = elements[0]!
  const last = elements[elements.length - 1]!
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}
watch(menuOpen, async open => {
  emit('menu-change', open)
  if (!import.meta.client) return
  if (open) {
    savedOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    await nextTick()
    if (menuOpen.value) mobileMenu.value?.querySelector('a')?.focus()
  } else {
    document.documentElement.style.overflow = savedOverflow
    menuButton.value?.focus({ preventScroll: true })
  }
})
watch(() => route.fullPath, closeMenu)
function onResize() { if (window.innerWidth > 800 && menuOpen.value) closeMenu() }
function onScroll() { scrolled.value = window.scrollY > 8 }
onMounted(() => {
  window.addEventListener('resize', onResize)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  window.removeEventListener('scroll', onScroll)
  if (menuOpen.value) document.documentElement.style.overflow = savedOverflow
})
</script>

<template>
  <header class="site-header" :class="{ 'menu-open': menuOpen, 'is-scrolled': scrolled }" @keydown.esc="closeMenu" @keydown="trapMenuFocus">
    <div class="header-inner">
      <NuxtLink to="/" class="wordmark" :inert="menuOpen || undefined" :aria-label="ru ? 'В начало' : 'Back to top'" @click="closeMenu">r33n<span>.</span></NuxtLink>
      <nav class="desktop-nav" :aria-label="ru ? 'Основная навигация' : 'Main navigation'">
        <NuxtLink v-for="link in links.filter(link => link.href !== '/#other-projects')" :key="link.href" :to="link.href">{{ link.label }}</NuxtLink>
      </nav>
      <a class="header-cta" href="https://t.me/r33n_dev" target="_blank" rel="noreferrer" :inert="menuOpen || undefined">Telegram <span aria-hidden="true">↗</span></a>
      <button class="language" :inert="menuOpen || undefined" @click="toggleLanguage" :aria-label="ru ? 'Switch to English' : 'Переключить на русский'">{{ ru ? 'EN' : 'RU' }}</button>
      <button ref="menuButton" class="menu-toggle" :aria-label="menuOpen ? (ru ? 'Закрыть меню' : 'Close menu') : (ru ? 'Открыть меню' : 'Open menu')" :aria-expanded="menuOpen" aria-controls="portfolio-mobile-nav" @click="menuOpen = !menuOpen"><span/><span/></button>
    </div>
    <Transition name="menu">
      <nav v-if="menuOpen" ref="mobileMenu" id="portfolio-mobile-nav" class="mobile-nav" :aria-label="ru ? 'Мобильная навигация' : 'Mobile navigation'">
        <NuxtLink v-for="link in links" :key="link.href" :to="link.href" @click="closeMenu">{{ link.label }}</NuxtLink>
        <a class="menu-telegram" href="https://t.me/r33n_dev" target="_blank" rel="noreferrer" @click="closeMenu">Telegram · @r33n_dev</a>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.site-header { position: fixed; inset: 0 0 auto; height: var(--header-height,64px); color: var(--n-fg); z-index: 50; font-family: var(--n-font); border-bottom: 1px solid transparent; transition: background-color .4s var(--n-ease), border-color .4s var(--n-ease), backdrop-filter .4s; }
.site-header.is-scrolled { background: rgb(0 0 0 / .72); border-bottom-color: var(--n-border); backdrop-filter: blur(14px) saturate(1.4); -webkit-backdrop-filter: blur(14px) saturate(1.4); }
.header-inner { width: min(100% - 64px,1200px); margin-inline: auto; position: relative; z-index: 2; height: 100%; display: flex; align-items: center; gap: 28px; }
a { color: inherit; text-decoration: none; }button { font: inherit; cursor: pointer; color: inherit; }
.wordmark { font-size: 19px; font-weight: 650; letter-spacing: -.04em; }.wordmark span { color: var(--n-accent); }
.desktop-nav { display: flex; margin-left: auto; gap: 4px; font-size: 14px; }
.desktop-nav a { padding: 7px 12px; border-radius: 8px; color: var(--n-muted); transition: color .25s, background-color .25s; }
.desktop-nav a:hover { color: var(--n-fg); background: rgb(255 255 255 / .06); }
.header-cta { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px; border-radius: 8px; background: var(--n-fg); color: #000; font-size: 13px; font-weight: 550; transition: transform .3s var(--n-ease), box-shadow .3s var(--n-ease); }
.header-cta:hover { transform: translateY(-1px); box-shadow: 0 6px 24px -8px rgb(255 255 255 / .4); }
.language { height: 34px; min-width: 40px; padding: 0 10px; border: 1px solid var(--n-border-strong); border-radius: 8px; background: transparent; font-size: 12px; font-family: var(--n-mono); color: var(--n-muted); transition: color .25s, border-color .25s; }
.language:hover { color: var(--n-fg); border-color: rgb(255 255 255 / .3); }
.menu-toggle { border: 0; background: transparent; min-height: 44px; padding: 8px; }.menu-toggle,.mobile-nav { display: none; }
@media(max-width:800px) {
  .header-inner { width: calc(100% - 40px); gap: 10px; }.desktop-nav,.header-cta { display: none; }.language { margin-left: auto; }
  .menu-toggle { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; width: 44px; height: 44px; }.menu-toggle span { display: block; width: 20px; height: 1.5px; background: currentColor; transition: transform .4s var(--n-ease); }
  .menu-open .menu-toggle span:first-child { transform: translateY(3.75px) rotate(45deg); }.menu-open .menu-toggle span:last-child { transform: translateY(-3.75px) rotate(-45deg); }
  .menu-open.site-header { background: #000; }
  .mobile-nav { position: fixed; inset: 0; height: 100dvh; z-index: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; background: #000; padding: calc(var(--header-height,64px) + 24px) 24px 32px; overflow-y: auto; }
  .mobile-nav>a { font-size: clamp(30px,8vw,44px); font-weight: 600; line-height: 1.15; letter-spacing: -.04em; animation: nav-in .6s var(--n-ease) backwards; }
  .mobile-nav>a:nth-child(2) { animation-delay: .05s; }.mobile-nav>a:nth-child(3) { animation-delay: .1s; }.mobile-nav>a:nth-child(4) { animation-delay: .15s; }
  .mobile-nav .menu-telegram { font-size: 15px; font-weight: 400; letter-spacing: 0; margin-top: auto; color: var(--n-muted); }.mobile-nav>a:first-child { margin-top: auto; }
  .menu-enter-active,.menu-leave-active { transition: opacity .35s var(--n-ease); }.menu-enter-from,.menu-leave-to { opacity: 0; }
}
@keyframes nav-in { from { opacity: 0; transform: translateY(14px); filter: blur(4px); } }
@media(prefers-reduced-motion:reduce) { *,*::before,*::after { transition: none !important; animation: none !important; } }
</style>

import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/**
 * Плавное появление блоков с атрибутом data-reveal внутри root.
 * Порядок внутри группы задаётся CSS-переменной --i (stagger).
 */
export function useReveal(root: Ref<HTMLElement | undefined>) {
  let observer: IntersectionObserver | undefined
  onMounted(() => {
    const nodes = root.value?.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!nodes?.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      nodes.forEach(node => node.classList.add('is-visible'))
      return
    }
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer?.unobserve(entry.target)
      }
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' })
    nodes.forEach(node => observer!.observe(node))
  })
  onBeforeUnmount(() => observer?.disconnect())
}

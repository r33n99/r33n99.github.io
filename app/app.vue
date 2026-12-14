<script setup lang="ts">
/**
 * Сайт всегда в тёмной теме: класс `dark` ставится до гидрации.
 */
/**
 * Класс `js` включает стартовые состояния scroll-reveal: без скрипта
 * анимации не запустятся, поэтому контент должен остаться видимым.
 */
const themeInitScript = `(function(){document.documentElement.classList.add('js','dark');})();`

useHead({
  script: [
    {
      key: 'portfolio-theme-init',
      innerHTML: themeInitScript,
      type: 'text/javascript',
      tagPriority: 'critical',
    },
  ],
})
</script>

<template>
  <div class="relative isolate min-h-screen overflow-x-clip">
    <NuxtPage />
  </div>
</template>

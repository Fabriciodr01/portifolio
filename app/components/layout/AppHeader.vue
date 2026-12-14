<script setup lang="ts">
import { SECTION_IDS } from '~/utils/sections'

const { t } = useI18n()

const navIds = SECTION_IDS.filter((id) => id !== 'hero')
const active = useSectionObserver(SECTION_IDS)

const scrolled = ref(false)
// Slides away while scrolling down, comes back on any scroll up.
const hidden = ref(false)
const menuOpen = ref(false)
const menuLoaded = ref(false)
const menuButton = ref<HTMLButtonElement>()
function openMenu() {
  menuLoaded.value = true
  menuOpen.value = true
}

onMounted(() => {
  let lastY = window.scrollY
  const onScroll = () => {
    const y = window.scrollY
    scrolled.value = y > 8
    const delta = y - lastY
    if (Math.abs(delta) < 6) return
    hidden.value = delta > 0 && y > 120 && !menuOpen.value
    lastY = y
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})
</script>

<template>
  <header
    class="sticky top-0 z-40 px-3 pt-3 transition-transform duration-300 ease-out sm:px-5 sm:pt-5"
    :class="hidden ? '-translate-y-[calc(100%+8px)]' : 'translate-y-0'"
    @focusin="hidden = false"
  >
    <div
      class="mx-auto flex w-fit items-center gap-2 rounded-full border border-border bg-surface/90 p-1.5 backdrop-blur-md transition-shadow duration-300 lg:gap-4 lg:pl-2"
      :class="scrolled ? 'shadow-pop' : 'shadow-none'"
    >
      <nav :aria-label="t('a11y.mainNav')" class="hidden lg:block">
        <ul class="flex items-center gap-0.5 text-sm">
          <li v-for="id in navIds" :key="id">
            <a
              :href="`#${id}`"
              class="rounded-full px-3 py-1.5 transition-colors duration-150"
              :class="active === id ? 'bg-chip text-text' : 'text-muted hover:text-text'"
              :aria-current="active === id ? 'location' : undefined"
            >
              {{ t(`nav.${id}`) }}
            </a>
          </li>
        </ul>
      </nav>

      <div class="flex items-center gap-1">
        <LayoutLangSwitch class="hidden lg:inline-flex lg:h-9 lg:px-3 lg:text-[13px]" />
        <LayoutThemeToggle />
        <a
          href="#contact"
          class="press hidden h-9 items-center rounded-full bg-btn px-4 text-[13px] font-medium text-btn-text hover:opacity-90 lg:inline-flex"
          >{{ t('header.letsTalk') }}</a
        >
        <button
          ref="menuButton"
          type="button"
          class="press inline-flex size-10 items-center justify-center rounded-full bg-btn text-btn-text lg:hidden"
          :aria-label="t('a11y.openMenu')"
          aria-haspopup="dialog"
          :aria-expanded="menuOpen"
          @click="openMenu"
        >
          <Icon name="lucide:menu" class="size-[18px]" aria-hidden="true" />
        </button>
      </div>
    </div>

    <LazyLayoutMobileMenu
      v-if="menuLoaded"
      v-model:open="menuOpen"
      :nav-ids="navIds"
      :active="active"
      @closed="menuButton?.focus()"
    />
  </header>
</template>

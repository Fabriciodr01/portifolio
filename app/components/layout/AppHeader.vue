<script setup lang="ts">
import { SECTION_IDS } from '~/utils/sections'

const { t } = useI18n()
const { data: profile } = await useProfile()

const navIds = SECTION_IDS.filter((id) => id !== 'hero')
const active = useSectionObserver(SECTION_IDS)

const scrolled = ref(false)
const menuOpen = ref(false)
const menuLoaded = ref(false)
const menuButton = ref<HTMLButtonElement>()
function openMenu() {
  menuLoaded.value = true
  menuOpen.value = true
}

const searchOpen = ref(false)
const searchLoaded = ref(false)
const searchReturn = ref<HTMLElement | null>(null)
function openSearch() {
  searchReturn.value = document.activeElement as HTMLElement | null
  searchLoaded.value = true
  searchOpen.value = true
}
const isMac = ref(true)

onMounted(() => {
  isMac.value = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
  const onScroll = () => (scrolled.value = window.scrollY > 8)
  const onKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null
    const typing = target?.closest('input, textarea, [contenteditable="true"]')
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      openSearch()
    } else if (e.key === '/' && !typing && !searchOpen.value) {
      e.preventDefault()
      openSearch()
    }
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('keydown', onKey)
  })
})
</script>

<template>
  <header class="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-5">
    <div
      class="mx-auto flex max-w-[1136px] items-center justify-between gap-3 rounded-full border border-border bg-surface/90 py-2 pr-2 pl-2.5 backdrop-blur-md transition-shadow duration-300"
      :class="scrolled ? 'shadow-pop' : 'shadow-none'"
    >
      <a
        href="#hero"
        class="press flex shrink-0 items-center gap-2.5 rounded-full text-base font-semibold tracking-tight"
      >
        <span
          class="flex size-9 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-accent-ink"
          aria-hidden="true"
          >FR</span
        >
        <span>{{ profile?.name.split(' ')[0] }}</span>
        <span class="sr-only">{{ profile?.name.split(' ').slice(1).join(' ') }}</span>
      </a>

      <nav :aria-label="t('a11y.mainNav')" class="hidden lg:block">
        <ul class="flex items-center gap-0.5 text-[15px]">
          <li v-for="id in navIds" :key="id">
            <a
              :href="`#${id}`"
              class="rounded-full px-3.5 py-2 transition-colors duration-150"
              :class="active === id ? 'bg-chip text-text' : 'text-muted hover:text-text'"
              :aria-current="active === id ? 'location' : undefined"
            >
              {{ t(`nav.${id}`) }}
            </a>
          </li>
        </ul>
      </nav>

      <div class="flex items-center gap-1.5">
        <button
          type="button"
          class="press flex h-10 items-center gap-2.5 rounded-full bg-chip px-3 text-sm text-muted hover:text-text xl:px-3.5"
          :aria-label="t('search.open')"
          aria-haspopup="dialog"
          :aria-keyshortcuts="isMac ? 'Meta+K' : 'Control+K'"
          @click="openSearch"
        >
          <Icon name="lucide:search" class="size-[15px]" aria-hidden="true" />
          <span class="hidden xl:inline">{{ t('search.button') }}</span>
          <kbd
            class="hidden rounded-md border border-border px-1.5 font-mono text-[11px] leading-5 lg:inline"
            aria-hidden="true"
            >{{ isMac ? '⌘K' : 'Ctrl K' }}</kbd
          >
        </button>
        <LayoutLangSwitch class="hidden lg:inline-flex" />
        <LayoutThemeToggle />
        <a
          href="#contact"
          class="press hidden h-10 items-center rounded-full bg-btn px-[18px] text-sm font-medium text-btn-text hover:opacity-90 lg:inline-flex"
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
    <LazyLayoutSearchPalette v-if="searchLoaded" v-model:open="searchOpen" @closed="searchReturn?.focus()" />
  </header>
</template>

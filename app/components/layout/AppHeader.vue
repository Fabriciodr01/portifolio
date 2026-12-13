<script setup lang="ts">
import { SECTION_IDS } from '~/utils/sections'

const { t } = useI18n()
const { data: profile } = await useProfile()

const navIds = SECTION_IDS.filter((id) => id !== 'hero')
const active = useSectionObserver(SECTION_IDS)

const compact = ref(false)
const menuOpen = ref(false)
const menuLoaded = ref(false)
const menuButton = ref<HTMLButtonElement>()
function openMenu() {
  menuLoaded.value = true
  menuOpen.value = true
}

// Sliding pill behind the active nav item.
const navList = ref<HTMLElement>()
const pill = reactive({ x: 0, w: 0, visible: false })
function movePill() {
  const el = navList.value?.querySelector<HTMLElement>(`[data-nav="${active.value}"]`)
  if (!el) {
    pill.visible = false
    return
  }
  pill.x = el.offsetLeft
  pill.w = el.offsetWidth
  pill.visible = true
}
watch(active, () => nextTick(movePill))

onMounted(() => {
  const onScroll = () => (compact.value = window.scrollY > 16)
  onScroll()
  movePill()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', movePill, { passive: true })
  document.fonts?.ready.then(movePill)
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', movePill)
  })
})
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b backdrop-blur-md backdrop-saturate-150 transition-[height,border-color,background-color] duration-300 ease-out-expo"
    :class="
      compact
        ? 'h-[var(--header-h-compact)] border-border bg-[var(--header-bg)]'
        : 'h-[var(--header-h)] border-transparent bg-transparent'
    "
  >
    <div class="container-page flex h-full items-center justify-between gap-6">
      <a href="#hero" class="group flex items-center gap-2.5 font-semibold text-text">
        <span
          class="inline-flex size-8 items-center justify-center rounded-lg bg-text font-mono text-xs text-bg transition-transform duration-300 ease-out-expo group-hover:-rotate-6"
          aria-hidden="true"
          >FR</span
        >
        <span class="hidden sm:inline">{{ profile?.name }}</span>
        <span class="sr-only sm:hidden">{{ profile?.name }}</span>
      </a>

      <nav :aria-label="t('a11y.mainNav')" class="hidden md:block">
        <ul
          ref="navList"
          class="relative flex items-center gap-1 rounded-full border border-border bg-surface/60 p-1"
        >
          <li
            class="pointer-events-none absolute top-1 bottom-1 rounded-full bg-surface-2 shadow-soft transition-[transform,width,opacity] duration-300 ease-out-expo"
            :style="{
              width: `${pill.w}px`,
              transform: `translateX(${pill.x - 4}px)`,
              opacity: pill.visible ? 1 : 0,
            }"
            aria-hidden="true"
          />
          <li v-for="id in navIds" :key="id" class="relative">
            <a
              :href="`#${id}`"
              :data-nav="id"
              class="block rounded-full px-4 py-1.5 text-sm transition-colors duration-200"
              :class="active === id ? 'text-text' : 'text-muted hover:text-text'"
              :aria-current="active === id ? 'location' : undefined"
            >
              {{ t(`nav.${id}`) }}
            </a>
          </li>
        </ul>
      </nav>

      <div class="flex items-center gap-1">
        <LayoutLangSwitch />
        <LayoutThemeToggle />

        <button
          ref="menuButton"
          type="button"
          class="ml-1 inline-flex size-9 items-center justify-center rounded-full text-text transition-colors hover:bg-surface-2 md:hidden"
          :aria-label="t('a11y.openMenu')"
          aria-haspopup="dialog"
          :aria-expanded="menuOpen"
          @click="openMenu"
        >
          <Icon name="lucide:menu" class="size-5" aria-hidden="true" />
        </button>
        <LazyLayoutMobileMenu
          v-if="menuLoaded"
          v-model:open="menuOpen"
          :nav-ids="navIds"
          :active="active"
          @closed="menuButton?.focus()"
        />
      </div>
    </div>
  </header>
</template>

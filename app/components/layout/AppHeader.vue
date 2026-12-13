<script setup lang="ts">
import { SECTION_IDS } from '~/utils/sections'

const { t } = useI18n()
const { locale: lang } = useLocalized()
const { data: profile } = await useProfile()
const config = useRuntimeConfig()
const publicPath = usePublicPath()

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

onMounted(() => {
  const onScroll = () => (compact.value = window.scrollY > 16)
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})

const resumeHref = computed(() => {
  const loc = lang.value
  const available = (config.public.resumeAvailable as Record<string, boolean> | undefined)?.[loc]
  const path = profile.value?.resume[loc]
  return available && path ? publicPath(path) : null
})
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b bg-bg transition-[height,border-color] duration-200 ease-out"
    :class="compact ? 'h-[var(--header-h-compact)] border-border' : 'h-[var(--header-h)] border-transparent'"
  >
    <div class="container-page flex h-full items-center justify-between gap-6">
      <a href="#hero" class="flex items-center gap-2 font-semibold tracking-tight text-text">
        <span
          class="inline-flex size-7 items-center justify-center rounded-sm bg-text font-mono text-xs text-bg"
          aria-hidden="true"
          >FR</span
        >
        <span class="hidden sm:inline">{{ profile?.name }}</span>
        <span class="sr-only sm:hidden">{{ profile?.name }}</span>
      </a>

      <nav :aria-label="t('a11y.mainNav')" class="hidden lg:block">
        <ul class="flex items-center gap-1">
          <li v-for="id in navIds" :key="id">
            <a
              :href="`#${id}`"
              class="relative rounded-sm px-3 py-2 text-sm transition-colors duration-150"
              :class="active === id ? 'text-accent' : 'text-muted hover:text-text'"
              :aria-current="active === id ? 'location' : undefined"
            >
              {{ t(`nav.${id}`) }}
              <span
                v-if="active === id"
                class="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent"
                aria-hidden="true"
              />
            </a>
          </li>
        </ul>
      </nav>

      <div class="flex items-center gap-1">
        <LayoutLangSwitch />
        <LayoutThemeToggle />
        <UiButton
          v-if="resumeHref"
          :href="resumeHref"
          size="sm"
          variant="secondary"
          class="ml-2 hidden sm:inline-flex"
          :aria-label="t('header.resumeAria')"
          download
        >
          <Icon name="lucide:file-down" class="size-4" aria-hidden="true" />
          {{ t('header.resume') }}
        </UiButton>

        <button
          ref="menuButton"
          type="button"
          class="ml-1 inline-flex size-9 items-center justify-center rounded-sm text-text hover:bg-surface-2 lg:hidden"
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
          :resume-href="resumeHref"
          @closed="menuButton?.focus()"
        />
      </div>
    </div>
  </header>
</template>

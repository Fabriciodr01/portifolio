<script setup lang="ts">
import emblaCarouselVue from 'embla-carousel-vue'
import type { ProjectsCollectionItem } from '@nuxt/content'

const props = defineProps<{ projects: ProjectsCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()

const items = computed(() => props.projects.items.slice(0, 3))
const [viewport, api] = emblaCarouselVue({ align: 'start', containScroll: 'trimSnaps', duration: 26 })
const selected = ref(0)
const snaps = ref<number[]>(items.value.map((_, i) => i))

function sync() {
  const a = api.value
  if (!a) return
  selected.value = a.selectedScrollSnap()
  snaps.value = a.scrollSnapList()
}

function onShow(e: Event) {
  const i = (e as CustomEvent<number>).detail
  api.value?.scrollTo(i)
}

watch(api, (a) => {
  if (!a) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) a.reInit({ duration: 1 })
  sync()
  a.on('select', sync).on('reInit', sync)
})
onMounted(() => window.addEventListener('projects:show', onShow))
onBeforeUnmount(() => window.removeEventListener('projects:show', onShow))

const total = computed(() => snaps.value.length)
const pad = (n: number) => String(n).padStart(2, '0')
const go = (d: number) => api.value?.scrollTo((selected.value + d + total.value) % total.value)

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    go(1)
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    go(-1)
  }
}

// Keep the focused slide in view when tabbing through slide content.
function onFocusIn(e: FocusEvent) {
  const slide = (e.target as HTMLElement).closest<HTMLElement>('[data-slide]')
  if (!slide || !api.value) return
  const i = Number(slide.dataset.slide)
  if (!api.value.slidesInView().includes(i)) api.value.scrollTo(i)
}
</script>

<template>
  <section id="projects" aria-labelledby="projects-title" class="container-page pb-24 sm:pb-28">
    <UiSectionTitle :title="t('sections.projects')" heading-id="projects-title">
      <template #aside>
        <div v-if="total > 1" class="flex items-center gap-2.5">
          <span class="mr-1.5 font-mono text-sm text-muted" aria-hidden="true">
            {{ pad(selected + 1) }} / {{ pad(total) }}
          </span>
          <button
            type="button"
            class="press flex size-12 items-center justify-center rounded-full border border-border bg-surface hover:border-soft"
            :aria-label="t('projects.previous')"
            aria-controls="projects-track"
            @click="go(-1)"
          >
            <Icon name="lucide:arrow-left" class="size-[18px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="press flex size-12 items-center justify-center rounded-full border border-border bg-surface hover:border-soft"
            :aria-label="t('projects.next')"
            aria-controls="projects-track"
            @click="go(1)"
          >
            <Icon name="lucide:arrow-right" class="size-[18px]" aria-hidden="true" />
          </button>
        </div>
      </template>
    </UiSectionTitle>

    <div
      v-reveal
      role="region"
      aria-roledescription="carousel"
      :aria-label="t('sections.projects')"
      @keydown="onKey"
    >
      <div
        ref="viewport"
        class="-mx-5 overflow-hidden px-5 sm:mx-0 sm:rounded-slide sm:px-0"
        @focusin="onFocusIn"
      >
        <div id="projects-track" class="flex touch-pan-y items-start gap-3 sm:gap-4 lg:items-stretch">
          <div
            v-for="(item, i) in items"
            :key="item.slug"
            :data-slide="i"
            role="group"
            aria-roledescription="slide"
            :aria-label="`${t('projects.position', { current: i + 1, total: items.length })}: ${l.t(item.title)}`"
            class="min-w-0 shrink-0 grow-0 basis-[92%] md:basis-[86%]"
          >
            <SectionProjectCard :item="item" :index="i" />
          </div>
        </div>
      </div>

      <div v-if="total > 1" class="mt-6 flex justify-center gap-2">
        <button
          v-for="(_, i) in snaps"
          :key="i"
          type="button"
          class="relative h-2 rounded-full transition-[width,background-color] duration-300"
          :class="i === selected ? 'w-7 bg-accent' : 'w-2 bg-border hover:bg-soft'"
          :aria-label="t('projects.goTo', { n: i + 1 })"
          :aria-current="i === selected ? 'true' : undefined"
          @click="api?.scrollTo(i)"
        >
          <span class="absolute -m-3 size-8" aria-hidden="true" />
        </button>
      </div>
      <p class="sr-only" aria-live="polite" aria-atomic="true">
        {{ t('projects.position', { current: selected + 1, total }) }}
      </p>
    </div>
  </section>
</template>

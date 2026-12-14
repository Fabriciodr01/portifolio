<script setup lang="ts">
import emblaCarouselVue from 'embla-carousel-vue'
import type { ProjectsCollectionItem } from '@nuxt/content'

const props = defineProps<{ projects: ProjectsCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()

const items = computed(() => props.projects.items.slice(0, 3))

const [viewport, api] = emblaCarouselVue({ align: 'center', containScroll: 'trimSnaps', duration: 26 })
const selected = ref(0)
const snaps = ref<number[]>(items.value.map((_, i) => i))
const canPrev = ref(false)
const canNext = ref(true)

function sync() {
  const a = api.value
  if (!a) return
  selected.value = a.selectedScrollSnap()
  snaps.value = a.scrollSnapList()
  canPrev.value = a.canScrollPrev()
  canNext.value = a.canScrollNext()
}

watch(api, (a) => {
  if (!a) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) a.reInit({ duration: 1 })
  sync()
  a.on('select', sync).on('reInit', sync).on('settle', sync)
})

const side = ref<'prev' | 'next' | null>(null)
function onPointer(e: MouseEvent) {
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  side.value = e.clientX - box.left < box.width / 2 ? 'prev' : 'next'
}

// An arrow disappears at either end; if it had focus, hand focus to the other one.
const prevBtn = ref<HTMLButtonElement>()
const nextBtn = ref<HTMLButtonElement>()
watch([canPrev, canNext], ([p, n], [wasP, wasN]) => {
  const active = document.activeElement
  if (wasN && !n && active === nextBtn.value) nextTick(() => prevBtn.value?.focus())
  if (wasP && !p && active === prevBtn.value) nextTick(() => nextBtn.value?.focus())
})

const total = computed(() => snaps.value.length)
function go(d: number) {
  const a = api.value
  if (!a) return
  if (d > 0) a.scrollNext()
  else a.scrollPrev()
}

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
  <section id="projects" aria-labelledby="projects-title" class="container-page pb-32 sm:pb-40 lg:pb-48">
    <UiSectionTitle :title="t('sections.projects')" heading-id="projects-title" />

    <div
      v-reveal
      role="region"
      aria-roledescription="carousel"
      :aria-label="t('sections.projects')"
      @keydown="onKey"
    >
      <div class="relative" @mousemove="onPointer" @mouseleave="side = null">
        <div ref="viewport" class="-mx-5 overflow-hidden px-5 sm:mx-0 sm:px-0" @focusin="onFocusIn">
          <div id="projects-track" class="flex touch-pan-y items-stretch">
            <div
              v-for="(item, i) in items"
              :key="item.slug"
              :data-slide="i"
              role="group"
              aria-roledescription="slide"
              :aria-label="`${t('projects.position', { current: i + 1, total: items.length })}: ${l.t(item.title)}`"
              class="relative min-w-0 shrink-0 grow-0 basis-[88%] pr-3 sm:pr-4 md:basis-[92%]"
            >
              <SectionProjectCard :item="item" :index="i" />
              <div
                class="slide-dim pointer-events-none absolute inset-0"
                :class="[{ 'is-on': i !== selected }, i < selected ? '[--dir:to_left]' : '[--dir:to_right]']"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <!-- Side arrows: the one on the half under the pointer fades in (hover devices only). -->
        <template v-if="total > 1">
          <button
            v-if="canPrev"
            ref="prevBtn"
            type="button"
            class="side-arrow press absolute top-1/2 left-4 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 shadow-pop backdrop-blur-md hover:border-soft [@media(hover:hover)]:flex"
            :class="{ 'is-shown': side === 'prev' }"
            :aria-label="t('projects.previous')"
            aria-controls="projects-track"
            @click="go(-1)"
          >
            <Icon name="lucide:arrow-left" class="size-[18px]" aria-hidden="true" />
          </button>
          <button
            v-if="canNext"
            ref="nextBtn"
            type="button"
            class="side-arrow press absolute top-1/2 right-4 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 shadow-pop backdrop-blur-md hover:border-soft [@media(hover:hover)]:flex"
            :class="{ 'is-shown': side === 'next' }"
            :aria-label="t('projects.next')"
            aria-controls="projects-track"
            @click="go(1)"
          >
            <Icon name="lucide:arrow-right" class="size-[18px]" aria-hidden="true" />
          </button>
        </template>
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

<style scoped>
/* Unfocused slides fade into the page from the edge you see, hinting there is more. */
.slide-dim {
  opacity: 0;
  transition: opacity 450ms cubic-bezier(0.2, 0.7, 0.2, 1);
  background: linear-gradient(var(--dir), color-mix(in srgb, var(--bg) 55%, transparent) 0, var(--bg) 110px);
}
.slide-dim.is-on {
  opacity: 1;
}
.side-arrow {
  opacity: 0;
  pointer-events: none;
  scale: 0.9;
  transition:
    opacity 200ms,
    scale 200ms cubic-bezier(0.2, 0.7, 0.2, 1),
    border-color 200ms;
}
.side-arrow.is-shown,
.side-arrow:focus-visible {
  opacity: 1;
  pointer-events: auto;
  scale: 1;
}
</style>

<script setup lang="ts" generic="T">
import emblaCarouselVue from 'embla-carousel-vue'

const props = defineProps<{ items: T[]; label: string; itemKey: (item: T) => string }>()
const { t } = useI18n()

const [viewport, api] = emblaCarouselVue({ align: 'start', containScroll: 'trimSnaps', duration: 22 })
const selected = ref(0)
const snaps = ref<number[]>([])
const canPrev = ref(false)
const canNext = ref(false)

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
  a.on('select', sync).on('reInit', sync)
})

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    api.value?.scrollNext()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    api.value?.scrollPrev()
  }
}

// Keep the focused slide in view when tabbing through slide content.
function onFocusIn(e: FocusEvent) {
  const slide = (e.target as HTMLElement).closest<HTMLElement>('[data-slide]')
  if (!slide || !api.value) return
  const i = Number(slide.dataset.slide)
  if (!api.value.slidesInView().includes(i)) api.value.scrollTo(i)
}

const multiPage = computed(() => snaps.value.length > 1)
</script>

<template>
  <section role="region" aria-roledescription="carousel" :aria-label="label" @keydown="onKey">
    <div ref="viewport" class="-my-8 overflow-hidden py-8" @focusin="onFocusIn">
      <div class="-ml-4 flex touch-pan-y">
        <div
          v-for="(item, i) in props.items"
          :key="itemKey(item)"
          :data-slide="i"
          role="group"
          aria-roledescription="slide"
          :aria-label="t('projects.position', { current: i + 1, total: props.items.length })"
          class="min-w-0 shrink-0 grow-0 basis-[88%] pl-4 sm:basis-1/2 lg:basis-1/3"
        >
          <slot :item="item" :index="i" />
        </div>
      </div>
    </div>

    <div v-show="multiPage" class="mt-6 flex items-center justify-between gap-4">
      <div class="flex gap-2">
        <button
          v-for="(_, i) in snaps"
          :key="i"
          type="button"
          class="h-1.5 rounded-full transition-all duration-300 ease-out-expo"
          :class="i === selected ? 'w-8 bg-accent' : 'w-4 bg-border-strong hover:bg-muted'"
          :aria-label="t('projects.goTo', { n: i + 1 })"
          :aria-current="i === selected ? 'true' : undefined"
          @click="api?.scrollTo(i)"
        />
      </div>
      <p class="sr-only" aria-live="polite" aria-atomic="true">
        {{ t('projects.position', { current: selected + 1, total: snaps.length }) }}
      </p>
      <div class="flex gap-2">
        <UiButton
          size="sm"
          :disabled="!canPrev"
          :aria-label="t('projects.previous')"
          @click="api?.scrollPrev()"
        >
          <Icon name="lucide:arrow-left" class="size-4" aria-hidden="true" />
        </UiButton>
        <UiButton size="sm" :disabled="!canNext" :aria-label="t('projects.next')" @click="api?.scrollNext()">
          <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
        </UiButton>
      </div>
    </div>
  </section>
</template>

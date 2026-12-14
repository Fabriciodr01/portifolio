<script setup lang="ts">
import { DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { SECTION_IDS } from '~/utils/sections'

// ⌘K / Ctrl K / "/" palette. Loaded lazily on first open (see AppHeader).
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ closed: [] }>()
const { t } = useI18n()
const l = useLocalized()

const { data } = await useAsyncData('search-index', async () => {
  const [projects, certificates] = await Promise.all([
    queryCollection('projects').first(),
    queryCollection('certificates').all(),
  ])
  return { projects, certificates }
})

interface Entry {
  id: string
  group: 'sections' | 'projects' | 'certificates'
  label: string
  sub?: string
  icon: string
  run: () => void
}

function goTo(hash: string, after?: () => void) {
  open.value = false
  // Wait for the dialog to release scroll lock before jumping.
  setTimeout(() => {
    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${hash}`)
    after?.()
  }, 60)
}

const entries = computed<Entry[]>(() => {
  const list: Entry[] = SECTION_IDS.map((id) => ({
    id: `s-${id}`,
    group: 'sections',
    label: t(`nav.${id}`),
    icon: 'lucide:hash',
    run: () => goTo(id),
  }))
  data.value?.projects?.items.forEach((p, i) =>
    list.push({
      id: `p-${p.slug}`,
      group: 'projects',
      label: l.t(p.title),
      sub: l.t(p.category),
      icon: 'lucide:folder-git-2',
      run: () =>
        goTo('projects', () => window.dispatchEvent(new CustomEvent('projects:show', { detail: i }))),
    }),
  )
  data.value?.certificates?.forEach((c) =>
    list.push({
      id: `c-${c.id}`,
      group: 'certificates',
      label: c.name,
      sub: c.issuer,
      icon: 'lucide:award',
      run: () => goTo('certificates'),
    }),
  )
  return list
})

const query = ref('')
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const results = computed(() => {
  const q = fold(query.value.trim())
  if (!q) return entries.value
  return entries.value.filter((e) => fold(`${e.label} ${e.sub ?? ''}`).includes(q))
})
const groups = computed(() =>
  (['sections', 'projects', 'certificates'] as const)
    .map((g) => ({ g, items: results.value.filter((e) => e.group === g) }))
    .filter((x) => x.items.length),
)

const activeIndex = ref(0)
watch(results, () => (activeIndex.value = 0))
watch(open, (o) => {
  if (o) {
    query.value = ''
    activeIndex.value = 0
  }
})
const activeId = computed(() => results.value[activeIndex.value]?.id)

const listbox = ref<HTMLElement>()
function move(d: number) {
  const n = results.value.length
  if (!n) return
  activeIndex.value = (activeIndex.value + d + n) % n
  nextTick(() =>
    listbox.value
      ?.querySelector(`#${CSS.escape(activeId.value ?? '')}`)
      ?.scrollIntoView({ block: 'nearest' }),
  )
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    move(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    move(-1)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    results.value[activeIndex.value]?.run()
  }
}

function onCloseAutoFocus(e: Event) {
  e.preventDefault()
  emit('closed')
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
      <DialogContent
        class="search-panel fixed inset-x-3 top-3 z-50 mx-auto flex max-h-[min(560px,80dvh)] max-w-[600px] flex-col overflow-hidden rounded-[24px] border border-border bg-surface shadow-pop focus:outline-none sm:top-[12vh]"
        :aria-describedby="undefined"
        @close-auto-focus="onCloseAutoFocus"
      >
        <DialogTitle class="sr-only">{{ t('search.open') }}</DialogTitle>
        <div class="flex items-center gap-3 border-b border-border px-5">
          <Icon name="lucide:search" class="size-[18px] shrink-0 text-soft" aria-hidden="true" />
          <input
            v-model="query"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-controls="search-results"
            :aria-expanded="results.length > 0"
            :aria-activedescendant="activeId"
            :aria-label="t('search.open')"
            :placeholder="t('search.placeholder')"
            class="h-14 w-full bg-transparent text-base text-text outline-none placeholder:text-soft"
            autocomplete="off"
            spellcheck="false"
            @keydown="onKey"
          />
        </div>
        <div
          id="search-results"
          ref="listbox"
          role="listbox"
          class="overflow-y-auto p-2"
          :aria-label="t('search.open')"
        >
          <p v-if="!groups.length" class="px-3 py-8 text-center text-muted">
            {{ t('search.empty', { q: query }) }}
          </p>
          <div v-for="grp in groups" :key="grp.g" role="group" :aria-labelledby="`grp-${grp.g}`" class="py-1">
            <p :id="`grp-${grp.g}`" class="px-3 pt-2 pb-1 font-mono text-xs text-soft uppercase">
              {{ t(`search.${grp.g}`) }}
            </p>
            <div
              v-for="e in grp.items"
              :id="e.id"
              :key="e.id"
              role="option"
              :aria-selected="e.id === activeId"
              class="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5"
              :class="e.id === activeId ? 'bg-chip' : ''"
              @mousemove="activeIndex = results.indexOf(e)"
              @click="e.run()"
            >
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text"
              >
                <Icon :name="e.icon" class="size-4" aria-hidden="true" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate font-medium">{{ e.label }}</span>
                <span v-if="e.sub" class="block truncate text-sm text-muted">{{ e.sub }}</span>
              </span>
              <Icon
                v-if="e.id === activeId"
                name="lucide:corner-down-left"
                class="size-4 shrink-0 text-soft"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
        <p class="hidden border-t border-border px-5 py-2.5 font-mono text-xs text-soft sm:block">
          {{ t('search.hint') }}
        </p>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.search-panel[data-state='open'] {
  animation: pop 220ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(-8px) scale(0.98);
  }
}
</style>

<script setup lang="ts">
import type { ExperienceCollectionItem } from '@nuxt/content'

const props = defineProps<{ experience: ExperienceCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()

type Company = ExperienceCollectionItem['companies'][number]
type Role = Company['roles'][number]

function nowYm() {
  const d = new Date()
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}
/** LinkedIn-style "1 yr 9 mos", counting both end months. */
function duration(start: string, end?: string) {
  const total = monthSpan(start, end ?? nowYm())
  const y = Math.floor(total / 12)
  const m = total % 12
  return [y ? t('experience.years', { n: y }, y) : '', m ? t('experience.months', { n: m }, m) : '']
    .filter(Boolean)
    .join(' ')
}
function range(r: Role) {
  return `${l.month(r.start)} – ${r.end ? l.month(r.end) : t('experience.present')}`
}

/** One timeline row per role, newest first (companies and their roles are stored newest first). */
const rows = computed(() =>
  props.experience.companies.flatMap((c) => c.roles.map((role) => ({ company: c, role }))),
)

// The line sits under the end of the title ("…worked"): its x is the title's text width (min 300px).
const titleText = ref<HTMLElement>()
const timeline = ref<HTMLElement>()
const lx = ref(400)
function measureTitle() {
  if (titleText.value) lx.value = Math.max(300, Math.round(titleText.value.getBoundingClientRect().width))
}

// The orange fill follows the reading mark (55% down the viewport); each role lights up as it passes it.
const rowEls = ref<HTMLElement[]>([])
const fill = ref(0)
const lit = ref<boolean[]>([])
const ready = ref(false)
let reduced = false
let frame = 0
function update() {
  frame = 0
  const tl = timeline.value
  if (!tl) return
  const box = tl.getBoundingClientRect()
  const h = Math.max(0, box.height - 16)
  if (reduced) {
    fill.value = h
    lit.value = rowEls.value.map(() => true)
    return
  }
  const mark = window.innerHeight * 0.55
  fill.value = Math.max(0, Math.min(1, (mark - box.top - 8) / (h || 1))) * h
  lit.value = rowEls.value.map((el) => el.getBoundingClientRect().top + 10 < mark)
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(update)
}

const ro = import.meta.client
  ? new ResizeObserver(() => {
      measureTitle()
      schedule()
    })
  : undefined
onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ready.value = true
  measureTitle()
  update()
  document.fonts?.ready.then(() => {
    measureTitle()
    schedule()
  })
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  if (titleText.value) ro?.observe(titleText.value)
  if (timeline.value) ro?.observe(timeline.value)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
})

/** Before hydration (or without JS) every row is fully shown. */
const isOn = (i: number) => !ready.value || lit.value[i] === true
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="container-page mb-[15vh]">
    <div class="mb-8 sm:mb-10">
      <h2 id="experience-title" class="section-title">
        <span ref="titleText">{{ t('sections.experience') }}</span>
      </h2>
    </div>

    <ol ref="timeline" class="timeline relative" :style="{ '--lx': `${lx}px` }">
      <span class="track" aria-hidden="true" />
      <span class="fill" :style="{ height: `${fill}px` }" aria-hidden="true" />
      <li
        v-for="({ company, role }, i) in rows"
        :key="`${company.company}-${role.start}`"
        ref="rowEls"
        class="row"
        :class="{ on: isOn(i) }"
      >
        <span class="dot" aria-hidden="true" />
        <div class="meta">
          <ExperienceLogo :company="company" />
          <div class="min-w-0">
            <p class="text-[15px] text-muted">{{ company.company }} · {{ l.t(company.location) }}</p>
            <h3 class="mt-0.5 mb-1 text-[22px] leading-tight font-semibold tracking-[-0.02em]">
              {{ l.t(role.title) }}
            </h3>
            <p class="font-mono text-[13px] text-muted">
              {{ range(role) }} · {{ duration(role.start, role.end) }}
            </p>
          </div>
        </div>
        <div class="desc">
          <ExperienceRoleBody :role="role" />
        </div>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.track,
.fill {
  position: absolute;
  left: 11px;
  top: 6px;
  width: 2px;
  border-radius: 2px;
}
.track {
  bottom: 6px;
  background: var(--border);
}
.fill {
  background: var(--accent);
  box-shadow: 0 0 12px rgb(255 122 26 / 0.45);
}
.row {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  padding: 0 0 56px 44px;
  opacity: 0.45;
  transition: opacity 400ms;
}
.row:last-child {
  padding-bottom: 0;
}
.row.on {
  opacity: 1;
}
.dot {
  position: absolute;
  left: 0;
  top: 2px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--bg);
  border: 2px solid var(--border);
  transition:
    border-color 300ms,
    transform 300ms;
}
.dot::after {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--border);
  transition: background 300ms;
}
.row.on .dot {
  border-color: var(--accent);
  transform: scale(1.08);
}
.row.on .dot::after {
  background: var(--accent);
}
.meta {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
@media (min-width: 900px) {
  .track,
  .fill {
    left: var(--lx);
    margin-left: -1px;
  }
  .row {
    grid-template-columns: calc(var(--lx) - 44px) minmax(0, 640px);
    column-gap: 88px;
    padding-left: 0;
  }
  .dot {
    left: var(--lx);
    margin-left: -12px;
  }
  .meta {
    grid-column: 1;
    grid-row: 1;
    flex-direction: row-reverse;
    text-align: right;
  }
  .desc {
    grid-column: 2;
    grid-row: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .row,
  .dot,
  .dot::after {
    transition: none;
  }
}
</style>

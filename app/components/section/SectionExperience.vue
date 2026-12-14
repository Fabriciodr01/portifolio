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
function companySpan(c: Company) {
  const start = c.roles.map((r) => r.start).sort()[0]!
  const ends = c.roles.map((r) => r.end)
  const end = ends.includes(undefined) ? undefined : (ends as string[]).sort().at(-1)
  return duration(start, end)
}

const companies = computed(() => props.experience.companies)

/** Orange dot: the ongoing role, or the newest one when none is ongoing. */
const current = computed<[number, number]>(() => {
  for (const [ci, c] of companies.value.entries()) {
    const ri = c.roles.findIndex((r) => !r.end)
    if (ri >= 0) return [ci, ri]
  }
  return [0, 0]
})
// The line starts at the first dot (measured, since the first company may open with a header).
const timeline = ref<HTMLElement>()
const lineTop = ref(38)
function measure() {
  const root = timeline.value
  const dot = root?.querySelector<HTMLElement>('.dot')
  if (root && dot) {
    lineTop.value = dot.getBoundingClientRect().top - root.getBoundingClientRect().top + dot.offsetHeight / 2
  }
  updateFade()
}
// Fade the bottom edge while there is more to scroll.
const scroller = ref<HTMLElement>()
const moreBelow = ref(false)
function updateFade() {
  const s = scroller.value
  if (s) moreBelow.value = s.scrollTop + s.clientHeight < s.scrollHeight - 4
}
// Pinned scroll: the section sticks below the header while the page's own scroll moves the
// history inside the card; once the history ends, the section lets go. The track is made taller
// by the hidden history (mapped 1:1) plus a hold zone at each end: a stretch of page scroll where
// the section stays pinned and nothing moves, so one flick at the top or bottom of the history
// does not throw the section off-centre. Nothing captures the wheel.
const track = ref<HTMLElement>()
const pin = ref<HTMLElement>()
const trackH = ref<number>()
let hidden = 0
let hold = 0
function sync() {
  const s = scroller.value
  if (!s || !track.value || !pin.value) return
  const stickTop = parseFloat(getComputedStyle(pin.value).top) || 0
  const pinned = stickTop - track.value.getBoundingClientRect().top
  s.scrollTop = Math.min(hidden, Math.max(0, pinned - hold))
  updateFade()
}
function layout() {
  measure()
  const s = scroller.value
  if (!s || !pin.value) return
  hidden = s.scrollHeight - s.clientHeight
  hold = hidden > 0 ? Math.min(200, window.innerHeight * 0.2) : 0
  trackH.value = hidden > 0 ? pin.value.offsetHeight + hidden + 2 * hold : undefined
  sync()
}
// Pinning (and the clipping it needs) starts only once JS runs; until then the whole history
// shows in the normal flow, so nothing is cut off before hydration or without JS.
const ready = ref(false)
const ro = import.meta.client ? new ResizeObserver(() => layout()) : undefined
onMounted(async () => {
  ready.value = true
  window.addEventListener('scroll', sync, { passive: true })
  await nextTick()
  layout()
  // The track grew after the browser jumped to a #hash in the static page: jump again.
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
  if (target && target.id !== 'experience') target.scrollIntoView({ behavior: 'instant' })
  ro?.observe(timeline.value!)
  ro?.observe(pin.value!)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  window.removeEventListener('scroll', sync)
})

const isCurrent = (ci: number, ri: number) => current.value[0] === ci && current.value[1] === ri
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="container-page pb-32 sm:pb-40 lg:pb-48">
    <!-- Title + card fit the screen below the header (shared --section-gap above and below);
         the timeline scrolls inside so its content keeps its size. -->
    <div ref="track" :style="{ height: trackH ? `${trackH}px` : undefined }">
      <div ref="pin" class="pin flex flex-col" :class="{ 'is-ready': ready }">
        <UiSectionTitle :title="t('sections.experience')" heading-id="experience-title" />

        <div v-reveal class="card relative flex min-h-0 flex-col overflow-hidden">
          <div ref="scroller" class="min-h-0 overflow-hidden px-5 py-2 sm:px-8">
            <!-- One continuous timeline for every company; only the text blocks are divided. -->
            <div ref="timeline" class="relative">
              <span
                class="timeline-line absolute bottom-0 left-[7px] w-0.5"
                :style="{ top: `${lineTop}px` }"
                aria-hidden="true"
              />
              <article v-for="(c, ci) in companies" :key="c.company" class="relative pl-8 sm:pl-10">
                <div class="py-6 sm:py-7" :class="ci > 0 ? 'border-t border-border' : ''">
                  <!-- One role: the role is the heading (LinkedIn's single-position layout). -->
                  <template v-if="c.roles.length === 1">
                    <div class="relative flex gap-4 sm:gap-5">
                      <span
                        class="dot absolute top-[6px] -left-8 sm:-left-10"
                        :class="{ 'is-current': isCurrent(ci, 0) }"
                        aria-hidden="true"
                      />
                      <ExperienceLogo :company="c" />
                      <div class="min-w-0">
                        <h3 class="text-xl leading-snug font-semibold tracking-[-0.02em] sm:text-[22px]">
                          {{ l.t(c.roles[0]!.title) }}
                        </h3>
                        <p class="mt-0.5 text-[15px] text-muted">{{ c.company }}</p>
                        <p class="mt-0.5 font-mono text-[13px] text-muted">
                          {{ range(c.roles[0]!) }} · {{ duration(c.roles[0]!.start, c.roles[0]!.end) }} ·
                          {{ l.t(c.location) }}
                        </p>
                      </div>
                    </div>
                    <div class="mt-4 sm:pl-[76px]">
                      <ExperienceRoleBody :role="c.roles[0]!" />
                    </div>
                  </template>

                  <!-- Several roles: company heading, then each role on the same line. -->
                  <template v-else>
                    <div class="flex gap-4 sm:gap-5">
                      <ExperienceLogo :company="c" />
                      <div class="min-w-0">
                        <h3 class="text-xl leading-snug font-semibold tracking-[-0.02em] sm:text-[22px]">
                          {{ c.company }}
                        </h3>
                        <p class="mt-0.5 text-[15px] text-muted">
                          {{ companySpan(c) }} · {{ l.t(c.location) }}
                        </p>
                      </div>
                    </div>
                    <ol class="mt-5">
                      <li v-for="(r, ri) in c.roles" :key="ri" class="relative pb-7 last:pb-0 sm:pl-[76px]">
                        <span
                          class="dot absolute top-[5px] -left-8 sm:-left-10"
                          :class="{ 'is-current': isCurrent(ci, ri) }"
                          aria-hidden="true"
                        />
                        <h4 class="text-lg leading-snug font-semibold">{{ l.t(r.title) }}</h4>
                        <p class="mt-1 font-mono text-[13px] text-muted">
                          {{ range(r) }} · {{ duration(r.start, r.end) }}
                        </p>
                        <div class="mt-3.5">
                          <ExperienceRoleBody :role="r" />
                        </div>
                      </li>
                    </ol>
                  </template>
                </div>
              </article>
            </div>
          </div>
          <span class="scroll-fade" :class="{ 'is-visible': moreBelow }" aria-hidden="true" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Pin only where title + card can fit the screen; on very short windows everything just flows. */
@media (min-height: 540px) {
  .pin.is-ready {
    position: sticky;
    top: calc(var(--header-h) + var(--section-gap));
    max-height: max(26rem, var(--section-fit));
  }
}
.scroll-fade {
  pointer-events: none;
  position: absolute;
  inset: auto 12px 0 0;
  height: 72px;
  background: linear-gradient(to bottom, transparent, var(--surface));
  opacity: 0;
  transition: opacity 200ms;
}
.scroll-fade.is-visible {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .scroll-fade {
    transition: none;
  }
}
.timeline-line {
  background: linear-gradient(to bottom, var(--border) 85%, transparent);
}
.dot {
  width: 16px;
  height: 16px;
  border-radius: 9999px;
  border: 3px solid var(--surface);
  background: var(--text-soft);
  box-shadow: 0 0 0 1px var(--text-soft);
}
.dot.is-current {
  background: var(--accent);
  box-shadow: 0 0 0 1px var(--accent);
}
</style>

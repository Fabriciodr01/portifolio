<script setup lang="ts">
import type {
  CertificatesCollectionItem,
  EducationCollectionItem,
  ProfileCollectionItem,
} from '@nuxt/content'

const props = defineProps<{
  certificates: CertificatesCollectionItem[]
  education: EducationCollectionItem
  languages: ProfileCollectionItem['languages']
}>()
const { t } = useI18n()
const l = useLocalized()

/** Featured first, then by `order`, then newest first. The date only orders them; it isn't shown. */
const sorted = computed(() =>
  [...props.certificates].sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      (a.order ?? Infinity) - (b.order ?? Infinity) ||
      b.issued.localeCompare(a.issued),
  ),
)

// ---------- List / Cards (Cards by default; the static HTML always renders Cards) ----------
type View = 'cards' | 'list'
const KEY = 'certView'
const view = ref<View>('cards')
function setView(v: View) {
  view.value = v
  try {
    localStorage.setItem(KEY, v)
  } catch {
    /* storage unavailable: the choice just isn't remembered */
  }
}

// ---------- scroll fades (horizontal row of cards, vertical list) ----------
const scroller = ref<HTMLElement>()
const fade = ref({ start: false, end: false })
function updateFade() {
  const s = scroller.value
  if (!s) return
  fade.value =
    view.value === 'cards'
      ? { start: s.scrollLeft > 4, end: s.scrollLeft + s.clientWidth < s.scrollWidth - 4 }
      : { start: s.scrollTop > 4, end: s.scrollTop + s.clientHeight < s.scrollHeight - 4 }
}

// ---------- badge shine ----------
let io: IntersectionObserver | undefined
let timer: ReturnType<typeof setInterval> | undefined
let reduced = false
let next = 0
function badges() {
  return [...(scroller.value?.querySelectorAll<HTMLElement>('.badge') ?? [])]
}
function shine(el: HTMLElement) {
  el.classList.remove('shine')
  void el.offsetWidth // restart the animation
  el.classList.add('shine')
}
function watchBadges() {
  io?.disconnect()
  if (reduced) return
  io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          shine(e.target as HTMLElement)
          io?.unobserve(e.target)
        }
      }),
    { threshold: 0.8 },
  )
  badges().forEach((b) => io!.observe(b))
}

const ro = import.meta.client ? new ResizeObserver(() => updateFade()) : undefined
onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'list' || saved === 'cards') view.value = saved
  } catch {
    /* keep Cards */
  }
  nextTick(() => {
    updateFade()
    watchBadges()
    if (scroller.value) ro?.observe(scroller.value)
  })
  if (!reduced) {
    // While the section is on screen, one badge shines every 2.6s.
    timer = setInterval(() => {
      const s = scroller.value
      if (document.hidden || !s) return
      const r = s.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const all = badges()
      if (all.length) shine(all[next++ % all.length]!)
    }, 2600)
  }
})
watch(view, () =>
  nextTick(() => {
    updateFade()
    watchBadges()
  }),
)
onBeforeUnmount(() => {
  io?.disconnect()
  ro?.disconnect()
  clearInterval(timer)
})
</script>

<template>
  <section id="certificates" aria-labelledby="certificates-title" class="container-page mb-[15vh]">
    <UiSectionTitle :title="t('sections.certificates')" heading-id="certificates-title">
      <template #aside>
        <div class="switch" role="group" :aria-label="t('certificates.view')">
          <button type="button" :aria-pressed="view === 'list'" @click="setView('list')">
            <Icon name="lucide:list" class="size-4" aria-hidden="true" />{{ t('certificates.list') }}
          </button>
          <button type="button" :aria-pressed="view === 'cards'" @click="setView('cards')">
            <Icon name="lucide:layout-grid" class="size-4" aria-hidden="true" />{{ t('certificates.cards') }}
          </button>
        </div>
      </template>
    </UiSectionTitle>

    <div class="relative" :class="view">
      <ul
        ref="scroller"
        class="scroller"
        tabindex="0"
        :aria-label="t('certificates.scrollRegion')"
        @scroll.passive="updateFade"
      >
        <!-- The degree: a long course, so it leads, in gold. -->
        <li v-for="ed in education.items" :key="ed.school" class="item-wrap">
          <article class="item degree">
            <div class="badge" :class="{ ic: !ed.logo }">
              <NuxtImg
                v-if="ed.logo"
                :src="asset(ed.logo)"
                :alt="`${ed.school} logo`"
                width="96"
                height="96"
                loading="lazy"
              />
              <Icon v-else name="lucide:graduation-cap" aria-hidden="true" />
            </div>
            <div class="body">
              <span class="degree-tag">{{ t('certificates.degree') }}</span>
              <h3>{{ l.t(ed.degree) }}</h3>
              <p class="issuer">{{ ed.school }} · {{ l.t(ed.status) }}</p>
              <p class="langs">
                <template v-for="(lang, i) in languages" :key="lang.name['en-US']">
                  <span v-if="i" class="text-muted"> · </span>{{ l.t(lang.name) }}
                  <span class="text-muted">{{ l.t(lang.level) }}</span>
                </template>
              </p>
            </div>
          </article>
        </li>

        <li v-for="c in sorted" :key="c.id" class="item-wrap">
          <component
            :is="c.url ? 'a' : 'article'"
            class="item"
            :href="c.url"
            :target="c.url ? '_blank' : undefined"
            :rel="c.url ? 'noopener noreferrer' : undefined"
          >
            <div class="badge" :class="{ ic: !c.logo }">
              <NuxtImg
                v-if="c.logo"
                :src="asset(c.logo)"
                :alt="`${c.issuer} badge`"
                width="96"
                height="96"
                loading="lazy"
              />
              <Icon v-else name="lucide:award" aria-hidden="true" />
            </div>
            <div class="body">
              <h3>{{ c.name }}</h3>
              <p class="issuer">{{ c.issuer }}</p>
              <ul v-if="c.skills.length" class="tags">
                <li v-for="s in c.skills" :key="s">
                  <UiChip>{{ s }}</UiChip>
                </li>
              </ul>
              <p v-if="c.credentialId" class="truncate font-mono text-xs text-muted">
                {{ t('certificates.credential') }}: {{ c.credentialId }}
              </p>
            </div>
            <span v-if="c.url" class="verified">
              <Icon name="lucide:check" class="size-3.5" aria-hidden="true" />{{ t('certificates.verified') }}
            </span>
          </component>
        </li>
      </ul>
      <span class="fade fade-start" :class="{ on: fade.start }" aria-hidden="true" />
      <span class="fade fade-end" :class="{ on: fade.end }" aria-hidden="true" />
    </div>
  </section>
</template>

<style scoped>
.switch {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 9999px;
  background: var(--chip);
}
.switch button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 7px 14px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  transition:
    background-color 200ms,
    color 200ms;
}
.switch button[aria-pressed='true'] {
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.08);
}

.scroller {
  outline-offset: 4px;
  scrollbar-width: none;
}
.scroller::-webkit-scrollbar {
  display: none;
}

/* ---------- shared item parts ---------- */
.item {
  position: relative;
  display: flex;
  color: inherit;
  text-decoration: none;
  transition:
    transform 300ms cubic-bezier(0.2, 0.7, 0.2, 1),
    box-shadow 300ms;
}
.item h3 {
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}
.issuer {
  margin-top: 4px;
  font-size: 14px;
  color: var(--text-muted);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.verified {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  align-self: flex-start;
  padding: 5px 10px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--accent-text);
  background: var(--accent-soft);
}
.degree-tag {
  display: inline-block;
  margin-bottom: 6px;
  font-family: var(--font-mono);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--gold-text);
}
.langs {
  margin-top: 10px;
  font-size: 14px;
}
.degree {
  border-color: var(--gold) !important;
  background: var(--gold-soft) !important;
  box-shadow: 0 0 0 1px var(--gold);
}

.badge {
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--chip);
  box-shadow:
    0 1px 2px rgb(0 0 0 / 0.06),
    0 10px 24px -12px rgb(20 18 16 / 0.35);
}
.badge img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.badge.ic {
  color: var(--accent-text);
  background: var(--accent-soft);
}
.badge.ic :deep(svg) {
  width: 45%;
  height: 45%;
}
/* Shine: a diagonal light sweep, once on entering the view, then one badge at a time. */
.badge::after {
  content: '';
  position: absolute;
  inset: -40%;
  background: linear-gradient(115deg, transparent 40%, rgb(255 255 255 / 0.7) 50%, transparent 60%);
  transform: translateX(-80%);
  pointer-events: none;
}
.badge.shine::after {
  animation: sweep 1s ease;
}
@keyframes sweep {
  to {
    transform: translateX(80%);
  }
}

.fade {
  position: absolute;
  pointer-events: none;
  opacity: 0;
  transition: opacity 200ms;
}
.fade.on {
  opacity: 1;
}

/* ---------- Cards: one horizontal row that scrolls sideways ---------- */
.cards .scroller {
  display: flex;
  gap: 16px;
  /* Room for the hover growth, which overflow would otherwise clip. */
  margin: -14px -14px;
  padding: 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 14px;
  overscroll-behavior-x: contain;
}
.cards .item-wrap {
  flex: none;
  width: min(80%, 240px);
  scroll-snap-align: start;
}
.cards .item {
  height: 100%;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow);
}
.cards .badge {
  width: 52px;
  height: 52px;
  border-radius: 14px;
}
.cards .item h3 {
  font-size: 17px;
}
.cards .body {
  display: flex;
  flex: 1;
  flex-direction: column;
}
.cards .langs {
  margin-top: auto;
  padding-top: 10px;
}
.cards .verified {
  margin-top: auto;
}
.cards .fade {
  top: 0;
  bottom: 0;
  width: 48px;
}
.cards .fade-start {
  left: -14px;
  background: linear-gradient(to right, var(--bg), transparent);
}
.cards .fade-end {
  right: -14px;
  background: linear-gradient(to left, var(--bg), transparent);
}

/* ---------- List: rows separated by hairlines, in a box that scrolls ---------- */
.list .scroller {
  max-height: 540px;
  margin: 0 -8px;
  padding: 0 8px;
  overflow-y: auto;
}
.list .item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 16px 20px;
  padding: 22px 0;
  border-top: 1px solid var(--border);
}
.list .item-wrap:last-child .item {
  border-bottom: 1px solid var(--border);
}
.list .item.degree {
  padding: 22px 20px;
  border: 1px solid var(--gold);
  border-radius: var(--radius-card);
  box-shadow: none;
}
.list .item-wrap:first-child + .item-wrap .item {
  border-top: 0;
  margin-top: 12px;
}
.list .badge {
  width: 96px;
  height: 96px;
  border-radius: 22px;
}
.list .item h3 {
  font-size: clamp(19px, 2.4vw, 24px);
}
.list .verified {
  grid-column: 2;
}
@media (min-width: 760px) {
  .list .item {
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 28px;
  }
  .list .verified {
    grid-column: auto;
    align-self: center;
  }
}
.list .fade-start {
  display: none;
}
.list .fade-end {
  left: 0;
  right: 0;
  bottom: 0;
  height: 72px;
  background: linear-gradient(to bottom, transparent, var(--bg));
}

/* Hovering grows the whole card (a little less for a full-width row). */
@media (hover: hover) {
  .cards .item:hover {
    transform: scale(1.04);
    box-shadow: var(--shadow-pop);
  }
  .list .item:hover {
    transform: scale(1.015);
  }
}
.cards .item:focus-visible {
  transform: scale(1.04);
}
.list .item:focus-visible {
  transform: scale(1.015);
}

@media (prefers-reduced-motion: reduce) {
  .badge::after {
    display: none;
  }
  .item,
  .fade {
    transition: none;
  }
  .cards .item:hover,
  .cards .item:focus-visible,
  .list .item:hover,
  .list .item:focus-visible {
    transform: none;
  }
}
</style>

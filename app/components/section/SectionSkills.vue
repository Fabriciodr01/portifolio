<script setup lang="ts">
import type {
  CertificatesCollectionItem,
  ExperienceCollectionItem,
  ProjectsCollectionItem,
  SkillsCollectionItem,
} from '@nuxt/content'
import { buildSkillGraph, edgesOf, skillFontSize, skillSources } from '#shared/skill-graph'
import { forceLayout, type Point } from '~/utils/force-layout'

const props = defineProps<{
  experience: ExperienceCollectionItem
  projects: ProjectsCollectionItem
  certificates: CertificatesCollectionItem[]
  skills: SkillsCollectionItem
}>()
const { t, locale } = useI18n()
const l = useLocalized()

const graph = computed(() =>
  buildSkillGraph(
    skillSources({
      experience: props.experience,
      projects: props.projects,
      certificates: props.certificates,
    }),
    props.skills,
  ),
)
const groups = computed(() =>
  props.skills.groups
    .map((g) => ({ ...g, nodes: graph.value.nodes.filter((n) => n.group === g.id) }))
    .filter((g) => g.nodes.length),
)
const treeEdges = computed(() => graph.value.edges.filter((e) => e.tree))

// ---------- selection ----------
const hot = ref<string | null>(null)
const pinned = ref<string | null>(null)
const only = ref<string | null>(null)
const neighbours = computed(
  () => new Set(hot.value ? edgesOf(graph.value, hot.value).map((x) => x.other) : []),
)
function state(id: string, group: string) {
  const isHot = hot.value === id
  const isNb = neighbours.value.has(id)
  return {
    hot: isHot,
    nb: isNb,
    dim: hot.value ? !isHot && !isNb : only.value !== null && group !== only.value,
  }
}
function edgeState(a: string, b: string) {
  const on = hot.value !== null && (a === hot.value || b === hot.value)
  return { on, off: hot.value !== null && !on }
}

function select(id: string | null) {
  if (id === hot.value) return
  hot.value = id
  connect(id)
  transmit(id)
}
function togglePin(id: string) {
  pinned.value = pinned.value === id ? null : id
  select(pinned.value)
}
function clear(e?: KeyboardEvent) {
  pinned.value = null
  select(null)
  ;(e?.currentTarget as HTMLElement | SVGElement | undefined)?.blur()
}
function onNodeKey(e: KeyboardEvent, id: string) {
  if (e.key === 'Escape') clear(e)
  else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    togglePin(id)
  }
}
function onEnter(e: PointerEvent, id: string) {
  if (e.pointerType === 'mouse') select(id)
}
function onLeave(e: PointerEvent) {
  // Back to the pinned skill, if any (or to nothing).
  if (e.pointerType === 'mouse') select(pinned.value)
}
function filter(id: string | null) {
  only.value = id
  pinned.value = null
  select(null)
}

// ---------- layout (client only, ≥ 640px) ----------
const FIELD_H = 640
const field = ref<HTMLElement>()
const svg = ref<SVGSVGElement>()
const filt = ref<HTMLElement>()
const wide = ref(true)
const laid = ref(false)
const sizes = ref<Record<string, { w: number; h: number }>>({})
const pos = ref<Record<string, Point>>({})
let fieldW = 0

function measure() {
  const out: Record<string, { w: number; h: number }> = {}
  for (const el of svg.value?.querySelectorAll<SVGTextElement>('text[data-id]') ?? []) {
    const n = graph.value.byId.get(el.dataset.id!)!
    const fs = skillFontSize(n.freq)
    out[n.id] = { w: el.getComputedTextLength() + fs * 2.2, h: fs * 2.3 }
  }
  sizes.value = out
}
function layout() {
  if (!field.value) return
  fieldW = field.value.clientWidth
  // Same rule as the CSS (the media query counts the scrollbar; clientWidth doesn't).
  if (!wide.value) return
  measure()
  const nodes = graph.value.nodes
  const index = new Map(nodes.map((n, i) => [n.id, i]))
  // Keep pills below the filters, which can wrap onto a second row on narrower fields.
  const top = Math.max(72, (filt.value?.offsetTop ?? 14) + (filt.value?.offsetHeight ?? 0) + 16)
  const points = forceLayout(
    nodes.map((n) => sizes.value[n.id] ?? { w: 80, h: 32 }),
    graph.value.edges.map((e) => ({ a: index.get(e.a)!, b: index.get(e.b)!, w: e.w })),
    fieldW,
    FIELD_H,
    { top },
  )
  pos.value = Object.fromEntries(nodes.map((n, i) => [n.id, points[i]!]))
  laid.value = true
  if (hot.value) connect(hot.value)
}
const p = (id: string) => pos.value[id] ?? { x: 0, y: 0 }

// ---------- connection lines ----------
interface Flow {
  key: number
  x1: number
  y1: number
  x2: number
  y2: number
  width: number
  delay: number
  out: boolean
}
const flows = ref<Flow[]>([])
const nbDelay = ref<Record<string, number>>({})
let flowKey = 0
function connect(id: string | null) {
  const old = new Set(flows.value.map((f) => f.key))
  flows.value = flows.value.map((f) => ({ ...f, out: true }))
  setTimeout(() => (flows.value = flows.value.filter((f) => !old.has(f.key))), 260)
  nbDelay.value = {}
  if (!id || !laid.value || !wide.value) return
  const from = p(id)
  const dist = (o: string) => Math.hypot(p(o).x - from.x, p(o).y - from.y)
  const links = edgesOf(graph.value, id).sort((a, b) => dist(a.other) - dist(b.other))
  const delays: Record<string, number> = {}
  links.forEach(({ edge, other }, i) => {
    const to = p(other)
    flows.value.push({
      key: ++flowKey,
      x1: from.x,
      y1: from.y,
      x2: to.x,
      y2: to.y,
      width: 1.2 + edge.w * 0.5,
      delay: i * 55,
      out: false,
    })
    delays[other] = i * 55 + 380
  })
  nbDelay.value = delays
}

// ---------- transmission ----------
const tx = ref({ name: '', rest: t('skills.idle'), typed: Infinity, live: false })
let txTimer: ReturnType<typeof setInterval> | undefined
let liveTimer: ReturnType<typeof setTimeout> | undefined
let reduced = false
function message(id: string | null) {
  if (!id) return { name: '', rest: t('skills.idle') }
  const n = graph.value.byId.get(id)!
  const where = n.usedIn.map((u) => l.t(u)).join(', ')
  const pals = edgesOf(graph.value, id)
    .slice(0, 3)
    .map((x) => x.other)
  return {
    name: n.id,
    rest:
      ` · ${t('skills.usedIn', { list: where })}` +
      (pals.length ? ` ${t('skills.pairedWith', { list: pals.join(', ') })}` : ''),
  }
}
function transmit(id: string | null) {
  clearInterval(txTimer)
  clearTimeout(liveTimer)
  const m = message(id)
  const total = m.name.length + m.rest.length
  if (reduced) {
    tx.value = { ...m, typed: total, live: false }
    return
  }
  tx.value = { ...m, typed: 0, live: id !== null }
  txTimer = setInterval(
    () => {
      tx.value.typed++
      if (tx.value.typed >= total) {
        clearInterval(txTimer)
        liveTimer = setTimeout(() => (tx.value.live = false), 400)
      }
    },
    id ? 16 : 28,
  )
}
const typedName = computed(() => tx.value.name.slice(0, tx.value.typed))
const typedRest = computed(() => tx.value.rest.slice(0, Math.max(0, tx.value.typed - tx.value.name.length)))
watch(locale, () => transmit(hot.value))

// ---------- cursor glow ----------
const glow = ref(false)
function onFieldMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || !wide.value || !field.value) return
  const b = field.value.getBoundingClientRect()
  field.value.style.setProperty('--mx', `${e.clientX - b.left}px`)
  field.value.style.setProperty('--my', `${e.clientY - b.top}px`)
  glow.value = true
}

// ---------- lifecycle ----------
let resizeTimer: ReturnType<typeof setTimeout> | undefined
let mq: MediaQueryList | undefined
const onMq = () => {
  wide.value = !!mq?.matches
  if (wide.value) layout()
  else connect(null)
}
const ro = import.meta.client
  ? new ResizeObserver(() => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        if (field.value && field.value.clientWidth !== fieldW) layout()
      }, 120)
    })
  : undefined
onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  mq = window.matchMedia('(min-width: 640px)')
  onMq()
  mq.addEventListener('change', onMq)
  layout()
  document.fonts?.ready.then(layout)
  if (field.value) ro?.observe(field.value)
  transmit(null)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  mq?.removeEventListener('change', onMq)
  clearInterval(txTimer)
  clearTimeout(liveTimer)
  clearTimeout(resizeTimer)
})
</script>

<template>
  <section id="skills" aria-labelledby="skills-title" class="mb-[15vh]">
    <div class="container-page">
      <h2 id="skills-title" class="section-title">{{ t('sections.skills') }}</h2>
      <p class="mt-3.5 mb-7 max-w-[560px] text-lg text-muted">{{ t('skills.intro') }}</p>
    </div>

    <div ref="field" class="field" :class="{ glow }" @pointermove="onFieldMove" @pointerleave="glow = false">
      <div ref="filt" class="filt" role="group" :aria-label="t('skills.filter')">
        <button type="button" :aria-pressed="only === null" @click="filter(null)">
          {{ t('skills.all') }}
        </button>
        <button
          v-for="g in groups"
          :key="g.id"
          type="button"
          :aria-pressed="only === g.id"
          @click="filter(g.id)"
        >
          {{ l.t(g.name) }}
        </button>
      </div>

      <svg ref="svg" class="graph" :class="{ ready: laid }" role="group" :aria-label="t('sections.skills')">
        <g aria-hidden="true">
          <line
            v-for="e in treeEdges"
            :key="`${e.a}|${e.b}`"
            class="edge"
            :class="edgeState(e.a, e.b)"
            :x1="p(e.a).x"
            :y1="p(e.a).y"
            :x2="p(e.b).x"
            :y2="p(e.b).y"
            :stroke-width="1 + e.w * 0.5"
          />
        </g>
        <g aria-hidden="true">
          <template v-for="f in flows" :key="f.key">
            <line
              class="flow"
              :class="{ out: f.out }"
              pathLength="1"
              :x1="f.x1"
              :y1="f.y1"
              :x2="f.x2"
              :y2="f.y2"
              :stroke-width="f.width"
              :style="{ animationDelay: `${f.delay}ms` }"
            />
            <circle
              class="pulse"
              :class="{ out: f.out }"
              r="3.5"
              :style="{
                offsetPath: `path('M${f.x1} ${f.y1} L${f.x2} ${f.y2}')`,
                animationDelay: `${f.delay}ms`,
              }"
            />
          </template>
        </g>
        <g
          v-for="n in graph.nodes"
          :key="n.id"
          class="node"
          :class="state(n.id, n.group)"
          :transform="`translate(${p(n.id).x},${p(n.id).y})`"
          :style="nbDelay[n.id] !== undefined ? { '--d': `${nbDelay[n.id]}ms` } : undefined"
          tabindex="0"
          role="button"
          :aria-pressed="pinned === n.id"
          :aria-label="t('skills.node', { name: n.id, n: n.freq })"
          @pointerenter="onEnter($event, n.id)"
          @pointerleave="onLeave"
          @click="togglePin(n.id)"
          @focus="select(n.id)"
          @keydown="onNodeKey($event, n.id)"
        >
          <g class="sc">
            <rect
              :x="-(sizes[n.id]?.w ?? 0) / 2"
              :y="-(sizes[n.id]?.h ?? 0) / 2"
              :width="sizes[n.id]?.w ?? 0"
              :height="sizes[n.id]?.h ?? 0"
              :rx="(sizes[n.id]?.h ?? 0) / 2"
            />
            <text
              :data-id="n.id"
              dominant-baseline="central"
              text-anchor="middle"
              :style="{ fontSize: `${skillFontSize(n.freq)}px` }"
            >
              {{ n.id }}
            </text>
          </g>
        </g>
      </svg>

      <div class="mob">
        <div v-for="g in groups" :key="g.id">
          <h3 class="mb-2 font-mono text-[13px] font-normal text-soft">{{ l.t(g.name) }}</h3>
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="n in g.nodes"
              :key="n.id"
              type="button"
              class="pill"
              :class="state(n.id, n.group)"
              :aria-pressed="pinned === n.id"
              :style="{ fontSize: `${skillFontSize(n.freq, 2)}px` }"
              @click="togglePin(n.id)"
            >
              {{ n.id }}
            </button>
          </div>
        </div>
      </div>

      <div class="zone" aria-hidden="true" />
      <div class="tx" :class="{ live: tx.live }">
        <span class="wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <p class="txt" aria-hidden="true">
          <b v-if="typedName">{{ typedName }}</b>{{ typedRest }}<span class="cur" />
        </p>
        <p class="sr-only" aria-live="polite">{{ tx.name }}{{ tx.rest }}</p>
      </div>
    </div>

    <ul class="sr-only" :aria-label="t('skills.byGroup')">
      <li v-for="g in groups" :key="g.id">{{ l.t(g.name) }}: {{ g.nodes.map((n) => n.id).join(', ') }}</li>
    </ul>
  </section>
</template>

<style scoped>
.field {
  position: relative;
  height: 640px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  overflow: hidden;
  touch-action: pan-y pinch-zoom;
  background: var(--field-bg);
}
/* Dot grid (the one allowed exception to the plain background), plus an accent copy around the pointer. */
.field::before,
.field::after {
  content: '';
  position: absolute;
  inset: 0 0 104px;
  pointer-events: none;
  background-size: 22px 22px;
  background-position: 11px 11px;
}
.field::before {
  background-image: radial-gradient(
    circle,
    var(--text-soft) var(--dots-size),
    transparent calc(var(--dots-size) + 0.4px)
  );
  opacity: var(--dots-opacity);
  mask-image: radial-gradient(ellipse 75% 85% at 50% 50%, #000 35%, transparent 100%);
}
.field::after {
  background-image: radial-gradient(
    circle,
    var(--dots-glow) calc(var(--dots-size) + 0.2px),
    transparent calc(var(--dots-size) + 0.6px)
  );
  opacity: 0;
  transition: opacity 400ms;
  mask-image: radial-gradient(
    circle 170px at var(--mx, -999px) var(--my, -999px),
    rgb(0 0 0 / 0.8),
    transparent 100%
  );
}
.field.glow::after {
  opacity: 1;
}

.filt {
  position: absolute;
  top: 14px;
  left: 0;
  right: 0;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  padding: 0 8px;
  pointer-events: none;
}
.filt button {
  pointer-events: auto;
  flex: none;
  min-height: 40px;
  padding: 8px 14px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  transition:
    background-color 200ms,
    color 200ms;
}
.filt button:hover {
  color: var(--text);
  background: var(--chip);
}
.filt button[aria-pressed='true'] {
  background: var(--btn);
  color: var(--btn-text);
}

.graph {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  visibility: hidden;
}
.graph.ready {
  visibility: visible;
}
.edge {
  stroke: var(--border);
  stroke-linecap: round;
  transition: opacity 300ms;
}
.edge.on {
  opacity: 0;
}
.edge.off {
  opacity: 0.15;
}
.flow {
  fill: none;
  stroke: var(--accent);
  stroke-linecap: round;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 500ms cubic-bezier(0.3, 0.7, 0.2, 1) forwards;
  transition: opacity 250ms;
}
.pulse {
  fill: var(--accent);
  opacity: 0;
  animation: ride 500ms cubic-bezier(0.3, 0.7, 0.2, 1) forwards;
}
.flow.out,
.pulse.out {
  opacity: 0;
}
@keyframes draw {
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes ride {
  0% {
    opacity: 0.9;
    offset-distance: 0%;
  }
  80% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    offset-distance: 100%;
  }
}

.node {
  cursor: pointer;
  outline: none;
  transition: opacity 250ms;
}
.node rect {
  fill: var(--surface);
  stroke: var(--border);
  stroke-width: 1;
  transition:
    fill 200ms,
    stroke 200ms;
}
.node text {
  fill: var(--text);
  font-weight: 500;
  pointer-events: none;
}
.node:hover rect,
.node:focus-visible rect {
  stroke: var(--accent);
}
.node:focus-visible rect {
  stroke-width: 2;
}
.node.dim {
  opacity: 0.2;
}
.node.hot rect {
  fill: var(--accent);
  stroke: var(--accent);
}
.node.hot text {
  fill: var(--accent-ink);
}
.node.nb rect {
  fill: var(--accent-soft);
  stroke: var(--accent);
  transition:
    fill 300ms var(--d, 0ms),
    stroke 300ms var(--d, 0ms);
}
/* Scale an inner group around the node's own origin: scaling the translated group would move it. */
.sc {
  transform-box: view-box;
  transform-origin: 0 0;
  transition: scale 450ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
.node.hot .sc {
  scale: 1.14;
}
.node.nb .sc {
  scale: 1.08;
  transition-delay: var(--d, 0ms);
}

.zone {
  position: absolute;
  inset: auto 0 0;
  height: 104px;
  border-top: 1px solid var(--border);
  pointer-events: none;
}
.tx {
  position: absolute;
  inset: auto 20px 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 104px;
  text-align: center;
  pointer-events: none;
}
.txt {
  max-width: 760px;
  font-family: var(--font-mono);
  font-size: clamp(12.5px, 1.5vw, 14px);
  line-height: 1.6;
  color: var(--text-muted);
}
.txt b {
  color: var(--text);
  font-weight: 500;
}
.cur {
  display: inline-block;
  width: 8px;
  height: 16px;
  margin-left: 2px;
  vertical-align: -3px;
  background: var(--accent);
  animation: blink 1s steps(1) infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
.wave {
  display: flex;
  flex: none;
  align-items: center;
  gap: 3px;
  height: 12px;
}
.wave i {
  width: 3px;
  height: 3px;
  border-radius: 2px;
  background: var(--text-soft);
}
.tx.live .wave i {
  background: var(--accent);
  animation: wave 700ms ease-in-out infinite;
}
.tx.live .wave i:nth-child(2) {
  animation-delay: -500ms;
}
.tx.live .wave i:nth-child(3) {
  animation-delay: -250ms;
}
.tx.live .wave i:nth-child(4) {
  animation-delay: -600ms;
}
.tx.live .wave i:nth-child(5) {
  animation-delay: -100ms;
}
@keyframes wave {
  0%,
  100% {
    height: 3px;
  }
  50% {
    height: 12px;
  }
}

.mob {
  display: none;
}
.pill {
  min-height: 40px;
  padding: 6px 14px;
  border: 1px solid var(--border);
  border-radius: 9999px;
  background: var(--surface);
  color: var(--text);
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 200ms,
    border-color 200ms,
    opacity 200ms;
}
.pill.hot {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
}
.pill.nb {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.pill.dim {
  opacity: 0.35;
}

/* Phone: no graph, dots or zone; filters scroll sideways, transmission between two rules, grouped pills. */
@media (max-width: 639px) {
  .field {
    display: flex;
    flex-direction: column;
    height: auto;
    background: none;
    padding: 0 20px 24px;
    border-bottom: 0;
  }
  .field::before,
  .field::after,
  .zone,
  .graph {
    display: none;
  }
  .filt {
    position: static;
    order: 1;
    flex-wrap: nowrap;
    justify-content: flex-start;
    overflow-x: auto;
    padding: 14px 0 4px;
    scrollbar-width: none;
  }
  .tx {
    position: static;
    order: 2;
    height: auto;
    min-height: 140px;
    margin-top: 12px;
    padding: 16px 0;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }
  .mob {
    order: 3;
    display: grid;
    gap: 22px;
    padding-top: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .flow {
    animation: none;
    stroke-dashoffset: 0;
  }
  .pulse {
    display: none;
  }
  .sc,
  .node,
  .node rect,
  .edge,
  .pill,
  .field::after {
    transition: none !important;
  }
}
</style>

<script setup lang="ts">
import { TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import type { ExperienceCollectionItem } from '@nuxt/content'

const props = defineProps<{ experience: ExperienceCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()

type Company = ExperienceCollectionItem['companies'][number]
const key = (c: Company) => c.company.toLowerCase().replace(/\W+/g, '-')
const tab = ref(key(props.experience.companies[0]!))

function duration(start: string, end?: string) {
  const now = new Date()
  const endYm = end ?? `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`
  const total = monthSpan(start, endYm)
  const y = Math.floor(total / 12)
  const m = total % 12
  return [y ? t('experience.years', { n: y }, y) : '', m ? t('experience.months', { n: m }, m) : '']
    .filter(Boolean)
    .join(' ')
}
const range = (start: string, end?: string) =>
  `${l.month(start)} – ${end ? l.month(end) : t('experience.present')}`

function companySpan(c: Company) {
  const starts = c.roles.map((r) => r.start).sort()
  const ends = c.roles.map((r) => r.end)
  const end = ends.includes(undefined) ? undefined : (ends as string[]).sort().at(-1)
  return { start: starts[0]!, end }
}
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="relative py-24 md:py-36">
    <div class="container-page">
      <UiSectionHeader :title="t('sections.experience')" heading-id="experience-title" />

      <TabsRoot v-model="tab" orientation="vertical" class="grid gap-8 md:grid-cols-[240px_1fr] md:gap-12">
        <TabsList
          v-reveal
          :aria-label="t('sections.experience')"
          class="relative flex gap-1 self-start overflow-x-auto md:sticky md:top-28 md:flex-col md:overflow-visible md:border-l md:border-border"
        >
          <TabsIndicator
            class="absolute hidden w-0.5 rounded-full bg-accent transition-[height,translate] duration-300 ease-out-expo md:block"
            :style="{
              height: 'var(--reka-tabs-indicator-size)',
              translate: '-1px var(--reka-tabs-indicator-position)',
            }"
          />
          <TabsTrigger
            v-for="c in experience.companies"
            :key="key(c)"
            :value="key(c)"
            class="group shrink-0 rounded-full border border-border px-4 py-2 text-left transition-colors duration-200 hover:bg-surface-2 data-[state=active]:border-accent/40 data-[state=active]:bg-accent-soft md:rounded-none md:rounded-r-lg md:border-0 md:px-5 md:py-3.5 md:data-[state=active]:bg-accent-soft"
          >
            <span
              class="block text-sm font-medium text-muted transition-colors group-hover:text-text group-data-[state=active]:text-text md:text-base"
            >
              {{ c.company }}
            </span>
            <span class="mt-0.5 hidden font-mono text-xs text-muted md:block">
              {{ l.month(companySpan(c).start) }} –
              {{ companySpan(c).end ? l.month(companySpan(c).end) : t('experience.present') }}
            </span>
          </TabsTrigger>
        </TabsList>

        <div v-reveal="1" class="min-w-0">
          <TabsContent
            v-for="c in experience.companies"
            :key="key(c)"
            :value="key(c)"
            force-mount
            class="panel focus-visible:outline-offset-8 data-[state=inactive]:hidden"
          >
            <header class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h3 class="text-2xl font-semibold text-text md:text-3xl">{{ c.company }}</h3>
              <p class="font-mono text-xs text-muted">{{ l.t(c.location) }}</p>
            </header>

            <ol class="relative mt-8 space-y-10">
              <li
                v-for="(role, ri) in c.roles"
                :key="ri"
                class="rise relative pl-7"
                :style="{ '--d': ri * 2 }"
              >
                <span
                  class="absolute top-2 left-0 size-2.5 rounded-full border-2"
                  :class="
                    ri === 0
                      ? 'border-accent bg-accent shadow-[0_0_0_4px_var(--accent-soft)]'
                      : 'border-border-strong bg-bg'
                  "
                  aria-hidden="true"
                />
                <span
                  v-if="ri < c.roles.length - 1"
                  class="absolute top-6 -bottom-8 left-[4.5px] w-px bg-border"
                  aria-hidden="true"
                />
                <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h4 class="text-lg font-medium text-text">{{ l.t(role.title) }}</h4>
                  <p class="font-mono text-xs text-muted">
                    {{ range(role.start, role.end) }} · {{ duration(role.start, role.end) }}
                  </p>
                </div>
                <p v-if="role.summary" class="mt-2 text-muted">{{ l.t(role.summary) }}</p>
                <ul class="mt-4 space-y-2.5">
                  <li
                    v-for="(h, hi) in l.tl(role.highlights)"
                    :key="hi"
                    class="rise flex gap-3 text-[15px] leading-relaxed text-text/90"
                    :style="{ '--d': ri * 2 + hi * 0.5 + 1 }"
                  >
                    <Icon
                      name="lucide:chevron-right"
                      class="mt-1 size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{{ h }}</span>
                  </li>
                </ul>
                <ul v-if="role.stack.length" class="mt-5 flex flex-wrap gap-1.5">
                  <li v-for="s in role.stack" :key="s">
                    <UiChip>{{ s }}</UiChip>
                  </li>
                </ul>
              </li>
            </ol>
          </TabsContent>
        </div>
      </TabsRoot>
    </div>
  </section>
</template>

<style scoped>
/* Re-runs every time a tab becomes active, staggered by --d. */
.panel[data-state='active'] .rise {
  animation: rise 520ms var(--ease-out) both;
  animation-delay: calc(var(--d, 0) * 45ms);
}
</style>

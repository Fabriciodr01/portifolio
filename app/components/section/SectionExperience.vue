<script setup lang="ts">
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from 'reka-ui'
import type { ExperienceCollectionItem } from '@nuxt/content'

const props = defineProps<{ experience: ExperienceCollectionItem }>()
const { t } = useI18n()
const l = useLocalized()

const roleKey = (ci: number, ri: number) => `role-${ci}-${ri}`
const defaultOpen = [roleKey(0, 0)]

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

function companyRange(ci: number) {
  const roles = props.experience.companies[ci]!.roles
  const starts = roles.map((r) => r.start).sort()
  const ends = roles.map((r) => r.end)
  const end = ends.includes(undefined) ? undefined : (ends as string[]).sort().at(-1)
  return `${l.month(starts[0])} – ${end ? l.month(end) : t('experience.present')}`
}
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="border-y border-border bg-surface">
    <div class="container-page py-20 md:py-28">
      <UiSectionHeader
        :index="sectionIndex('experience')"
        :total="SECTION_IDS.length"
        :label="t('nav.experience')"
        :title="t('sections.experience')"
        heading-id="experience-title"
      />
      <div class="md:grid md:grid-cols-12">
        <AccordionRoot
          type="multiple"
          :default-value="defaultOpen"
          :unmount-on-hide="false"
          class="md:col-span-9 md:col-start-4"
        >
          <UiTimeline>
            <UiTimelineItem
              v-for="(company, ci) in experience.companies"
              :key="company.company"
              :title="company.company"
              :meta="`${companyRange(ci)} · ${l.t(company.location)}`"
              :current="ci === 0"
            >
              <div class="overflow-hidden rounded-md border border-border bg-bg">
                <AccordionItem
                  v-for="(role, ri) in company.roles"
                  :key="roleKey(ci, ri)"
                  :value="roleKey(ci, ri)"
                  class="border-b border-border last:border-b-0"
                >
                  <AccordionHeader as="h4">
                    <AccordionTrigger
                      class="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-surface-2"
                    >
                      <span class="flex-1">
                        <span class="block font-medium text-text">{{ l.t(role.title) }}</span>
                        <span class="mt-1 block font-mono text-xs text-muted">
                          {{ l.month(role.start) }} –
                          {{ role.end ? l.month(role.end) : t('experience.present') }} ·
                          {{ duration(role.start, role.end) }}
                          <template v-if="role.mode"> · {{ l.t(role.mode) }}</template>
                        </span>
                      </span>
                      <Icon
                        name="lucide:chevron-down"
                        class="size-4 shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
                        aria-hidden="true"
                      />
                    </AccordionTrigger>
                  </AccordionHeader>
                  <AccordionContent class="accordion-content overflow-hidden">
                    <div class="px-5 pb-5">
                      <p v-if="role.summary" class="mb-3 text-muted">{{ l.t(role.summary) }}</p>
                      <ul class="space-y-2">
                        <li v-for="(h, hi) in l.tl(role.highlights)" :key="hi" class="flex gap-3 text-text">
                          <span class="mt-2.5 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          <span>{{ h }}</span>
                        </li>
                      </ul>
                      <ul v-if="role.stack.length" class="mt-4 flex flex-wrap gap-2">
                        <li v-for="s in role.stack" :key="s">
                          <UiChip>{{ s }}</UiChip>
                        </li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </div>
            </UiTimelineItem>
          </UiTimeline>
        </AccordionRoot>
      </div>
    </div>
  </section>
</template>

<style scoped>
.accordion-content[data-state='open'] {
  animation: open 220ms ease-out;
}
.accordion-content[data-state='closed'] {
  animation: close 180ms ease-out;
}
@keyframes open {
  from {
    height: 0;
    opacity: 0;
  }
  to {
    height: var(--reka-accordion-content-height);
    opacity: 1;
  }
}
@keyframes close {
  from {
    height: var(--reka-accordion-content-height);
    opacity: 1;
  }
  to {
    height: 0;
    opacity: 0;
  }
}
</style>

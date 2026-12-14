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
</script>

<template>
  <section id="experience" aria-labelledby="experience-title" class="container-page pb-24 sm:pb-28">
    <UiSectionTitle :title="t('sections.experience')" heading-id="experience-title" />

    <div v-reveal class="card px-5 py-2 sm:px-8">
      <article
        v-for="c in companies"
        :key="c.company"
        class="border-b border-border py-6 last:border-b-0 sm:py-7"
      >
        <!-- One role: the role is the heading (LinkedIn's single-position layout). -->
        <template v-if="c.roles.length === 1">
          <div class="flex gap-4 sm:gap-5">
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

        <!-- Several roles: company heading, roles on a connected timeline. -->
        <template v-else>
          <div class="flex gap-4 sm:gap-5">
            <ExperienceLogo :company="c" />
            <div class="min-w-0">
              <h3 class="text-xl leading-snug font-semibold tracking-[-0.02em] sm:text-[22px]">
                {{ c.company }}
              </h3>
              <p class="mt-0.5 text-[15px] text-muted">{{ companySpan(c) }} · {{ l.t(c.location) }}</p>
            </div>
          </div>
          <ol class="relative mt-5 sm:ml-[76px]">
            <li v-for="(r, ri) in c.roles" :key="ri" class="relative pb-7 pl-8 last:pb-0">
              <span
                v-if="ri < c.roles.length - 1"
                class="absolute top-4 bottom-0 left-[7px] w-0.5 bg-border"
                aria-hidden="true"
              />
              <span
                class="absolute top-[5px] left-0 size-4 rounded-full border-[3px] border-surface bg-accent ring-1 ring-accent"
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
      </article>
    </div>
  </section>
</template>

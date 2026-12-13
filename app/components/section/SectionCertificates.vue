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

const INITIAL = 3
const sorted = computed(() =>
  [...props.certificates].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || b.issued.localeCompare(a.issued),
  ),
)
const showAll = ref(false)
const visible = computed(() => (showAll.value ? sorted.value : sorted.value.slice(0, INITIAL)))
const hiddenCount = computed(() => sorted.value.length - INITIAL)
</script>

<template>
  <section id="certificates" aria-labelledby="certificates-title" class="container-page py-20 md:py-28">
    <UiSectionHeader
      :index="sectionIndex('certificates')"
      :total="SECTION_IDS.length"
      :label="t('nav.certificates')"
      :title="t('sections.certificates')"
      heading-id="certificates-title"
    />

    <div class="grid gap-4 md:grid-cols-12">
      <div v-reveal class="grid gap-4 md:col-span-12 md:grid-cols-2">
        <UiCard v-for="ed in education.items" :key="ed.school" as="article" class="flex gap-4">
          <span
            class="inline-flex size-10 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent"
          >
            <Icon name="lucide:graduation-cap" class="size-5" aria-hidden="true" />
          </span>
          <div>
            <p class="mono-label">{{ t('certificates.education') }}</p>
            <h3 class="mt-1 text-lg font-semibold tracking-tight text-text">{{ l.t(ed.degree) }}</h3>
            <p class="text-muted">{{ ed.school }}</p>
            <p class="mt-2 font-mono text-xs text-muted">{{ l.t(ed.status) }}</p>
          </div>
        </UiCard>
        <UiCard as="article" class="flex gap-4">
          <span
            class="inline-flex size-10 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent"
          >
            <Icon name="lucide:languages" class="size-5" aria-hidden="true" />
          </span>
          <div class="flex-1">
            <p class="mono-label">{{ t('certificates.languages') }}</p>
            <dl class="mt-2 space-y-1.5">
              <div
                v-for="lang in languages"
                :key="lang.name['en-US']"
                class="flex items-baseline justify-between gap-4"
              >
                <dt class="font-medium text-text">{{ l.t(lang.name) }}</dt>
                <dd class="font-mono text-sm text-muted">{{ l.t(lang.level) }}</dd>
              </div>
            </dl>
          </div>
        </UiCard>
      </div>

      <div v-if="sorted.length" class="mt-8 md:col-span-12">
        <h3 class="mono-label mb-4">{{ t('certificates.certificates') }} · {{ sorted.length }}</h3>
        <ul id="certificate-list" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="c in visible" :key="c.id" v-reveal>
            <UiCard as="article" class="flex h-full flex-col gap-3">
              <div class="flex items-start justify-between gap-3">
                <NuxtImg
                  v-if="c.logo"
                  :src="c.logo"
                  :alt="c.issuer"
                  width="32"
                  height="32"
                  loading="lazy"
                  class="size-8 rounded-sm object-contain"
                />
                <Icon v-else name="lucide:award" class="size-6 text-accent" aria-hidden="true" />
                <span v-if="c.featured" class="font-mono text-xs text-accent">{{
                  t('certificates.featured')
                }}</span>
              </div>
              <h4 class="font-semibold tracking-tight text-text">{{ c.name }}</h4>
              <p class="text-sm text-muted">
                {{ c.issuer }} · {{ t('certificates.issued', { date: l.month(c.issued) }) }}
                <template v-if="c.expires">
                  · {{ t('certificates.expires', { date: l.month(c.expires) }) }}</template
                >
              </p>
              <ul v-if="c.skills.length" class="flex flex-wrap gap-1.5">
                <li v-for="s in c.skills" :key="s">
                  <UiChip>{{ s }}</UiChip>
                </li>
              </ul>
              <div
                v-if="c.credentialId || c.url"
                class="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3 text-xs"
              >
                <span v-if="c.credentialId" class="truncate font-mono text-muted">
                  <span class="sr-only">{{ t('certificates.credential') }}: </span>{{ c.credentialId }}
                </span>
                <a
                  v-if="c.url"
                  :href="c.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link ml-auto shrink-0 font-medium"
                >
                  {{ t('certificates.verify') }}<span class="sr-only">: {{ c.name }}</span> ↗
                </a>
              </div>
            </UiCard>
          </li>
        </ul>
        <div v-if="hiddenCount > 0" class="mt-6 flex justify-center">
          <UiButton :aria-expanded="showAll" aria-controls="certificate-list" @click="showAll = !showAll">
            {{ showAll ? t('certificates.showLess') : t('certificates.showAll', { n: sorted.length }) }}
          </UiButton>
        </div>
      </div>
    </div>
  </section>
</template>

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

const INITIAL = 4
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
  <section id="certificates" aria-labelledby="certificates-title" class="container-page py-24 md:py-36">
    <UiSectionHeader :title="t('sections.certificates')" heading-id="certificates-title" />

    <div
      class="grid gap-5"
      :class="sorted.length ? 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'md:grid-cols-2'"
    >
      <!-- Education + languages -->
      <div class="grid content-start gap-5" :class="!sorted.length && 'md:col-span-2 md:grid-cols-2'">
        <div v-for="(ed, i) in education.items" :key="ed.school" v-reveal="i">
          <UiCard as="article" interactive>
            <div class="flex items-start gap-4">
              <span
                class="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent"
              >
                <Icon name="lucide:graduation-cap" class="size-5" aria-hidden="true" />
              </span>
              <div>
                <p class="mono-label">{{ t('certificates.education') }}</p>
                <h3 class="mt-1.5 text-lg font-semibold text-text">{{ l.t(ed.degree) }}</h3>
                <p class="text-muted">{{ ed.school }}</p>
                <p
                  class="mt-3 inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 font-mono text-[11px] text-success"
                >
                  <Icon name="lucide:circle-check" class="size-3" aria-hidden="true" />
                  {{ l.t(ed.status) }}
                </p>
              </div>
            </div>
          </UiCard>
        </div>

        <div v-reveal="1">
          <UiCard as="article" interactive class="h-full">
            <div class="flex items-start gap-4">
              <span
                class="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent"
              >
                <Icon name="lucide:languages" class="size-5" aria-hidden="true" />
              </span>
              <div class="flex-1">
                <p class="mono-label">{{ t('certificates.languages') }}</p>
                <dl class="mt-3 space-y-2.5">
                  <div
                    v-for="lang in languages"
                    :key="lang.name['en-US']"
                    class="flex items-baseline justify-between gap-4 border-b border-border pb-2.5 last:border-0 last:pb-0"
                  >
                    <dt class="font-medium text-text">{{ l.t(lang.name) }}</dt>
                    <dd class="font-mono text-xs text-muted">{{ l.t(lang.level) }}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </UiCard>
        </div>
      </div>

      <!-- Certificates -->
      <div v-if="sorted.length">
        <ul id="certificate-list" class="grid gap-5 sm:grid-cols-2">
          <li v-for="(c, i) in visible" :key="c.id" v-reveal="i">
            <UiCard as="article" interactive class="group flex h-full flex-col gap-3">
              <div class="flex items-start justify-between gap-3">
                <NuxtImg
                  v-if="c.logo"
                  :src="c.logo"
                  :alt="c.issuer"
                  width="40"
                  height="40"
                  loading="lazy"
                  class="size-10 rounded-lg object-contain"
                />
                <span
                  v-else
                  class="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-surface-2 text-accent transition-transform duration-300 ease-out-expo group-hover:-rotate-6"
                >
                  <Icon name="lucide:award" class="size-5" aria-hidden="true" />
                </span>
                <span
                  v-if="c.featured"
                  class="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] text-accent"
                >
                  {{ t('certificates.featured') }}
                </span>
              </div>
              <h4 class="mt-1 font-semibold text-text">{{ c.name }}</h4>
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
                  class="link ml-auto inline-flex shrink-0 items-center gap-1 font-medium"
                >
                  {{ t('certificates.verify') }}<span class="sr-only">: {{ c.name }}</span>
                  <Icon name="lucide:arrow-up-right" class="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </UiCard>
          </li>
        </ul>
        <div v-if="hiddenCount > 0" class="mt-6 flex justify-center">
          <UiButton :aria-expanded="showAll" aria-controls="certificate-list" @click="showAll = !showAll">
            {{ showAll ? t('certificates.showLess') : t('certificates.showAll', { n: sorted.length }) }}
            <Icon
              name="lucide:chevron-down"
              class="size-4 transition-transform duration-300 ease-out-expo"
              :class="showAll && 'rotate-180'"
              aria-hidden="true"
            />
          </UiButton>
        </div>
      </div>
    </div>
  </section>
</template>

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

const INITIAL = 6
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
  <section
    id="certificates"
    aria-labelledby="certificates-title"
    class="container-page pb-32 sm:pb-40 lg:pb-48"
  >
    <UiSectionTitle :title="t('sections.certificates')" heading-id="certificates-title" />

    <ul id="certificate-list" class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
      <li v-for="c in visible" :key="c.id" v-reveal>
        <article class="card card-lift flex h-full flex-col gap-2.5 p-6 sm:p-[26px]">
          <div class="flex items-center justify-between gap-3">
            <NuxtImg
              v-if="c.logo"
              :src="asset(c.logo)"
              :alt="`${c.issuer} badge`"
              width="44"
              height="44"
              loading="lazy"
              class="size-11 rounded-[12px] object-cover"
            />
            <span
              v-else
              class="flex size-11 items-center justify-center rounded-[12px] bg-accent-soft text-accent-text"
            >
              <Icon name="lucide:award" class="size-5" aria-hidden="true" />
            </span>
            <span class="font-mono text-xs text-muted uppercase">{{ l.month(c.issued) }}</span>
          </div>
          <h3 class="mt-1.5 text-[19px] leading-snug font-semibold tracking-[-0.015em]">{{ c.name }}</h3>
          <p class="text-[15px] text-muted">
            {{ c.issuer }}<template v-if="c.skills.length"> · {{ c.skills.join(', ') }}</template>
          </p>
          <p v-if="c.credentialId" class="truncate font-mono text-xs text-muted">
            {{ t('certificates.credential') }}: {{ c.credentialId }}
          </p>
          <a
            v-if="c.url"
            :href="c.url"
            target="_blank"
            rel="noopener noreferrer"
            class="link mt-auto pt-1.5 text-[15px] font-medium"
          >
            {{ t('certificates.verify') }}<span class="sr-only">: {{ c.name }}</span> ↗
          </a>
        </article>
      </li>

      <li v-for="ed in education.items" :key="ed.school" v-reveal>
        <article class="card card-lift flex h-full flex-col gap-2.5 p-6 sm:p-[26px]">
          <div class="flex items-center justify-between gap-3">
            <NuxtImg
              v-if="ed.logo"
              :src="asset(ed.logo)"
              :alt="`${ed.school} logo`"
              width="44"
              height="44"
              loading="lazy"
              class="size-11 rounded-[12px] object-cover"
            />
            <span
              v-else
              class="flex size-11 items-center justify-center rounded-[12px] bg-accent-soft text-accent-text"
            >
              <Icon name="lucide:graduation-cap" class="size-5" aria-hidden="true" />
            </span>
            <span class="font-mono text-xs text-muted uppercase">{{ t('certificates.degree') }}</span>
          </div>
          <h3 class="mt-1.5 text-[19px] leading-snug font-semibold tracking-[-0.015em]">
            {{ l.t(ed.degree) }}
          </h3>
          <p class="text-[15px] text-muted">{{ ed.school }} · {{ l.t(ed.status) }}</p>
          <p class="mt-auto pt-1.5 text-[15px]">
            <template v-for="(lang, i) in languages" :key="lang.name['en-US']">
              <span v-if="i" class="text-muted"> · </span>{{ l.t(lang.name) }}
              <span class="text-muted">{{ l.t(lang.level) }}</span>
            </template>
          </p>
        </article>
      </li>
    </ul>

    <div v-if="hiddenCount > 0" class="mt-6 flex justify-center">
      <UiButton :aria-expanded="showAll" aria-controls="certificate-list" @click="showAll = !showAll">
        {{ showAll ? t('certificates.showLess') : t('certificates.showAll', { n: sorted.length }) }}
      </UiButton>
    </div>
  </section>
</template>

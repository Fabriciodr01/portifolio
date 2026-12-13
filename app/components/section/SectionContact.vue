<script setup lang="ts">
import type { ProfileCollectionItem } from '@nuxt/content'

const props = defineProps<{ profile: ProfileCollectionItem }>()
const { t } = useI18n()

const copied = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(props.profile.contact.email)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    window.location.href = `mailto:${props.profile.contact.email}`
  }
}

const links = computed(() => [
  {
    label: t('contact.linkedin'),
    href: props.profile.contact.linkedin,
    icon: 'lucide:linkedin',
    text: props.profile.contact.linkedin.replace(/^https?:\/\/(www\.)?/, ''),
  },
  {
    label: t('contact.github'),
    href: props.profile.contact.github,
    icon: 'lucide:github',
    text: props.profile.contact.github.replace(/^https?:\/\//, ''),
  },
])
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="grid-bg border-t border-border">
    <div class="container-page py-24 md:py-36">
      <p class="mono-label" aria-hidden="true">
        [ {{ String(sectionIndex('contact')).padStart(2, '0') }} /
        {{ String(SECTION_IDS.length).padStart(2, '0') }} ] ·
        {{ t('nav.contact') }}
      </p>
      <h2
        id="contact-title"
        class="mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-text md:text-7xl"
      >
        {{ t('sections.contact') }}
      </h2>
      <p class="mt-6 max-w-2xl text-lg text-muted">{{ t('contact.lead') }}</p>

      <div v-reveal class="mt-10 grid gap-4 lg:grid-cols-12">
        <div
          class="flex flex-col justify-between gap-4 rounded-md border border-border bg-surface p-6 sm:flex-row sm:items-center lg:col-span-6"
        >
          <div class="min-w-0">
            <p class="mono-label">{{ t('contact.email') }}</p>
            <a
              :href="`mailto:${profile.contact.email}`"
              class="link mt-1 block truncate text-xl font-medium md:text-2xl"
            >
              {{ profile.contact.email }}
            </a>
          </div>
          <UiButton class="shrink-0" @click="copy">
            <Icon :name="copied ? 'lucide:check' : 'lucide:copy'" class="size-4" aria-hidden="true" />
            <span aria-live="polite">{{ copied ? t('contact.copied') : t('contact.copy') }}</span>
          </UiButton>
        </div>
        <ul class="grid gap-4 sm:grid-cols-2 lg:col-span-6">
          <li v-for="link in links" :key="link.href">
            <a
              :href="link.href"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex h-full items-center gap-4 rounded-md border border-border bg-surface p-6 transition-colors duration-150 hover:border-accent"
            >
              <Icon :name="link.icon" class="size-5 text-muted group-hover:text-accent" aria-hidden="true" />
              <span class="min-w-0">
                <span class="mono-label block">{{ link.label }}</span>
                <span class="block truncate text-sm text-text">{{ link.text }}</span>
              </span>
            </a>
          </li>
        </ul>
      </div>

      <p
        v-if="profile.openToRemote"
        class="mt-8 inline-flex items-center gap-2 rounded-sm border border-accent/40 bg-accent-soft px-3 py-1.5 font-mono text-xs text-accent"
      >
        <span class="size-2 rounded-full bg-accent" aria-hidden="true" />
        {{ t('contact.remote') }} · {{ profile.location }}
      </p>
    </div>
  </section>
</template>

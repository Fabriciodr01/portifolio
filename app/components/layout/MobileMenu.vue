<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'

// Loaded lazily on first open (see AppHeader), keeping Reka's dialog code out of the entry bundle.
defineProps<{ navIds: readonly string[]; active: string; resumeHref: string | null }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ closed: [] }>()
const { t } = useI18n()

function onCloseAutoFocus(e: Event) {
  e.preventDefault()
  emit('closed')
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/40" />
      <DialogContent
        class="fixed inset-y-0 right-0 z-50 flex w-[min(320px,85vw)] flex-col gap-6 border-l border-border bg-surface p-6 shadow-soft focus:outline-none"
        :aria-describedby="undefined"
        @close-auto-focus="onCloseAutoFocus"
      >
        <div class="flex items-center justify-between">
          <DialogTitle class="mono-label">{{ t('a11y.mainNav') }}</DialogTitle>
          <DialogClose
            class="inline-flex size-9 items-center justify-center rounded-sm hover:bg-surface-2"
            :aria-label="t('a11y.closeMenu')"
          >
            <Icon name="lucide:x" class="size-5" aria-hidden="true" />
          </DialogClose>
        </div>
        <nav :aria-label="t('a11y.mainNav')">
          <ul class="flex flex-col">
            <li v-for="id in navIds" :key="id">
              <a
                :href="`#${id}`"
                class="block border-b border-border py-3 text-lg"
                :class="active === id ? 'text-accent' : 'text-text'"
                @click="open = false"
              >
                {{ t(`nav.${id}`) }}
              </a>
            </li>
          </ul>
        </nav>
        <UiButton
          v-if="resumeHref"
          :href="resumeHref"
          variant="secondary"
          :aria-label="t('header.resumeAria')"
          download
        >
          <Icon name="lucide:file-down" class="size-4" aria-hidden="true" />
          {{ t('header.resume') }}
        </UiButton>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

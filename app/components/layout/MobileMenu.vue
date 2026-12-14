<script setup lang="ts">
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'

// Loaded lazily on first open (see AppHeader), keeping Reka's dialog code out of the entry bundle.
defineProps<{ navIds: readonly string[]; active: string }>()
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
      <DialogOverlay class="menu-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
      <DialogContent
        class="menu-panel fixed inset-x-3 top-3 z-50 flex flex-col gap-2 rounded-[28px] border border-border bg-surface p-3 shadow-pop focus:outline-none sm:inset-x-5 sm:top-5"
        :aria-describedby="undefined"
        @close-auto-focus="onCloseAutoFocus"
      >
        <div class="flex items-center justify-between pl-3">
          <DialogTitle class="text-sm font-medium text-muted">{{ t('a11y.mainNav') }}</DialogTitle>
          <DialogClose
            class="press inline-flex size-10 items-center justify-center rounded-full bg-chip"
            :aria-label="t('a11y.closeMenu')"
          >
            <Icon name="lucide:x" class="size-[18px]" aria-hidden="true" />
          </DialogClose>
        </div>
        <nav :aria-label="t('a11y.mainNav')">
          <ul class="flex flex-col">
            <li v-for="id in navIds" :key="id">
              <a
                :href="`#${id}`"
                class="flex items-center justify-between rounded-2xl px-3 py-3.5 text-2xl font-semibold tracking-tight"
                :class="active === id ? 'bg-chip' : ''"
                @click="open = false"
              >
                {{ t(`nav.${id}`) }}
                <Icon name="lucide:arrow-right" class="size-5 text-soft" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </nav>
        <div class="flex items-center gap-2 border-t border-border px-1 pt-3">
          <LayoutLangSwitch class="inline-flex" @click="open = false" />
          <a
            href="#contact"
            class="press ml-auto inline-flex h-10 items-center rounded-full bg-btn px-[18px] text-sm font-medium text-btn-text"
            @click="open = false"
            >{{ t('header.letsTalk') }}</a
          >
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.menu-panel[data-state='open'] {
  animation: drop 260ms cubic-bezier(0.2, 0.7, 0.2, 1);
}
.menu-overlay[data-state='open'] {
  animation: fade 200ms ease-out;
}
@keyframes drop {
  from {
    opacity: 0;
    transform: translateY(-12px) scale(0.98);
  }
}
@keyframes fade {
  from {
    opacity: 0;
  }
}
</style>

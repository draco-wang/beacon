<template>
  <nav class="relative flex h-11 shrink-0 items-center border-b border-slate-200 bg-white px-3" aria-label="页面导航">
    <button
      type="button"
      class="inline-flex shrink-0 items-center gap-1 border-0 bg-transparent p-0 text-sm text-slate-700"
      @click="emit('back')"
    >
      <Icon name="arrow-left" size="18" />
      <span v-if="props.backText">{{ props.backText }}</span>
    </button>
    <span class="pointer-events-none absolute left-1/2 max-w-[60%] -translate-x-1/2 truncate text-[0.95rem] font-semibold text-slate-900">
      {{ props.title }}
    </span>
  </nav>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'

const props = withDefaults(
  defineProps<{
    title?: string
    backText?: string
  }>(),
  {
    title: '',
    backText: '返回',
  },
)

const emit = defineEmits<{ (e: 'back'): void }>()
</script>

<template>
  <svg
    :width="sizeValue"
    :height="sizeValue"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    v-html="markup"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ICONS } from './icons'

/**
 * 公共图标（内联 SVG，按 name 渲染）。
 * class / style 等属性会透传到 <svg>。
 */
const props = withDefaults(
  defineProps<{
    name?: string
    size?: number | string
  }>(),
  {
    name: '',
    size: 16,
  },
)

const sizeValue = computed(() =>
  typeof props.size === 'number' ? props.size : String(props.size),
)

const markup = computed(() => ICONS[props.name] ?? ICONS.cross)
</script>

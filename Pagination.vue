<template>
  <div class="flex items-center justify-between" v-bind="$attrs">
    <span class="text-xs text-slate-400">{{ summary }}</span>
    <div class="flex items-center gap-2">
      <button type="button" :class="buttonClass" :disabled="prevDisabled" @click="prev">
        上一页
      </button>
      <button type="button" :class="buttonClass" :disabled="nextDisabled" @click="next">
        下一页
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

/**
 * 列表分页条：页码模式，输出「共 N 条，第 x/y 页」摘要与上一页/下一页按钮。
 *
 * - 通过 `prev` / `next` 事件通知宿主翻页（宿主保留自己的加载逻辑）；
 * - 同时输出 `update:page`，可直接 `v-model:page`。
 */
const props = withDefaults(
  defineProps<{
    total: number
    /** 当前页（1 起）。 */
    page?: number
    /** 总页数。 */
    totalPages?: number
    /** 摘要里的单位，如「条」「辆」「个用户」。 */
    unit?: string
  }>(),
  {
    page: 1,
    totalPages: 1,
    unit: '条',
  },
)

const emit = defineEmits<{
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'update:page', value: number): void
}>()

const summary = computed(
  () => `共 ${props.total} ${props.unit}，第 ${props.page}/${props.totalPages} 页`,
)

const prevDisabled = computed(() => props.page <= 1)
const nextDisabled = computed(() => props.page >= props.totalPages)

const buttonClass =
  'inline-flex items-center rounded-md border-0 px-3 py-1.5 text-xs font-semibold text-slate-600 transition disabled:cursor-not-allowed disabled:opacity-40'

function prev() {
  if (prevDisabled.value) return
  emit('update:page', props.page - 1)
  emit('prev')
}

function next() {
  if (nextDisabled.value) return
  emit('update:page', props.page + 1)
  emit('next')
}
</script>

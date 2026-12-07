<template>
  <DemoCard v-slot="{ params }" name="轻提示" path="Toast.vue" :extra-controls="extraControls">
    <button
      type="button"
      class="h-9 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
      @click="show(params)"
    >
      显示提示
    </button>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import { useNotice } from '@/stores/notice'
import type { NoticeVariant } from '@beacon/toast-types'

const notice = useNotice()

const extraControls = [
  { name: 'message', kind: 'string' as const, default: '操作成功' },
  {
    name: 'variant',
    kind: 'enum' as const,
    options: ['success', 'error', 'warning', 'info'],
    default: 'success',
  },
]

function show(params: Record<string, unknown>) {
  notice.notify(String(params.message ?? ''), params.variant as NoticeVariant)
}
</script>

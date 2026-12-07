<template>
  <DemoCard v-slot="{ params }" name="警告" path="Alert.vue" :extra-controls="extraControls">
    <button
      type="button"
      class="h-9 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700"
      @click="show(params)"
    >
      显示警告
    </button>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import { useAlert } from '@/stores/alert'
import type { AlertVariant } from '@beacon/alert-types'

const alert = useAlert()

const extraControls = [
  { name: 'message', kind: 'string' as const, default: '当前网络不稳定，请稍后重试' },
  {
    name: 'variant',
    kind: 'enum' as const,
    options: ['success', 'warning', 'error', 'info'],
    default: 'warning',
  },
]

function show(params: Record<string, unknown>) {
  alert.push(String(params.message ?? ''), params.variant as AlertVariant)
}
</script>

<template>
  <DemoCard
    name="节日特效"
    path="HolidayEffect.vue"
    :omit-params="['duration', 'autoPlay', 'force', 'zIndex']"
  >
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="h-9 rounded-lg bg-red-900 px-4 text-sm font-medium text-white hover:bg-red-800"
        @click="show"
      >
        预览新年烟花
      </button>
      <span class="text-xs text-slate-500">
        元旦 1 月 1-4 日、春节除夕至正月初八
      </span>
    </div>

    <HolidayEffect v-if="active" :key="runId" force @complete="active = false" />
  </DemoCard>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DemoCard from './DemoCard.vue'
import HolidayEffect from '@beacon/HolidayEffect.vue'

const active = ref(false)
const runId = ref(0)

function show() {
  runId.value += 1
  active.value = true
}
</script>

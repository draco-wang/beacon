<template>
  <DemoCard v-slot="{ params }" name="浮层" path="Popover.vue" :omit-params="['zIndex', 'open']">
    <Popover
      :open="open"
      :placement="params.placement"
      :close-on-outside="params.closeOnOutside"
      :closable="params.closable"
      @outside="open = false"
      @close="open = false"
    >
      <template #trigger>
        <button
          type="button"
          class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          @click="open = !open"
        >
          打开 Popover
        </button>
      </template>

      <div class="w-48 rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-600 shadow-lg">
        这里是浮层内容
      </div>
    </Popover>
  </DemoCard>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DemoCard from './DemoCard.vue'
import Popover from '@beacon/Popover.vue'

const open = ref(false)
</script>

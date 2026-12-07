<template>
  <DemoCard name="图标" path="Icon.vue" :show-controls="false">
    <div class="grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-y-5">
      <div
        v-for="icon in iconNames"
        :key="icon"
        class="flex flex-col items-center gap-1.5 text-slate-600"
      >
        <Icon :name="icon" :size="22" />
        <code class="text-[11px] text-slate-400">{{ icon }}</code>
      </div>
    </div>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Icon from '@beacon/Icon.vue'
import { iconNames } from '@beacon/icons'
</script>

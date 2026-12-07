<template>
  <DemoCard v-slot="{ params }" name="复选框" path="Checkbox.vue">
    <label class="flex items-center gap-2 text-sm text-slate-700">
      <Checkbox v-model="params.modelValue" :disabled="params.disabled" />
      选项
    </label>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Checkbox from '@beacon/Checkbox.vue'
</script>

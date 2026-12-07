<template>
  <DemoCard v-slot="{ params }" name="选择器" path="Select.vue">
    <div class="w-full max-w-xs">
      <Select
        v-model="params.modelValue"
        :options="cityOptions"
        :placeholder="params.placeholder"
        :filterable="params.filterable"
        :clearable="params.clearable"
        :disabled="params.disabled"
      />
    </div>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Select from '@beacon/Select.vue'

const cityOptions = [
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '杭州', value: 'hangzhou' },
]
</script>

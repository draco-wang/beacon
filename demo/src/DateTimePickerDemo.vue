<template>
  <DemoCard v-slot="{ params }" name="日期时间" path="DateTimePicker.vue">
    <DateTimePicker
      v-model="params.modelValue"
      :type="params.type"
      :placeholder="params.placeholder"
      :editable="params.editable"
      :disable-future="params.disableFuture"
      :layout="params.layout"
      :panel="params.panel"
      :show-seconds="params.showSeconds"
    />
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import DateTimePicker from '@beacon/DateTimePicker.vue'
</script>

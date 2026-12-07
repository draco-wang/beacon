<template>
  <DemoCard v-slot="{ params }" name="开关" path="Switch.vue">
    <Switch
      v-model="params.modelValue"
      :active-color="params.activeColor"
      :inactive-color="params.inactiveColor"
      :disabled="params.disabled"
    />
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Switch from '@beacon/Switch.vue'
</script>

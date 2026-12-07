<template>
  <DemoCard v-slot="{ params }" name="按钮" path="Button.vue" :omit-params="['variant']">
    <Button :size="params.size">按钮</Button>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Button from '@beacon/Button.vue'
</script>

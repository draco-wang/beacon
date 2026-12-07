<template>
  <DemoCard
    v-slot="{ params }"
    name="输入框"
    path="Input.vue"
    :enums="{ type: ['text', 'number', 'password'] }"
  >
    <div class="w-full max-w-xs">
      <Input v-model="params.modelValue" :type="params.type" placeholder="请输入" />
    </div>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Input from '@beacon/Input.vue'
</script>

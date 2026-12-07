<template>
  <component :is="selectedDemo.component" v-if="selectedDemo" :key="selectedDemo.id" />
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { demos } from './demos'

const route = useRoute()
const selectedDemo = computed(() => demos.find((demo) => demo.id === route.params.id))

watch(
  selectedDemo, (demo) => {
    document.title = demo ? `${demo.label} · beacon demo` : 'beacon demo'
  },
  { immediate: true },
)
</script>

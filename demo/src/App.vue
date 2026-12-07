<template>
  <Alert class="absolute inset-x-0 top-0 z-[1500]" :alerts="alert.alerts" :on-dismiss="alert.dismiss" />

  <div class="flex h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
  <section id="demo-menu" class="flex h-full w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
    <nav class="min-h-0 flex-1 overflow-y-auto p-3" aria-label="组件目录">
      <RouterLink
        v-for="demo in demos"
        :key="demo.id"
        :to="`/components/${demo.id}`"
        class="group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors"
        :class="
          activeId === demo.id
            ? 'bg-blue-50 font-medium text-blue-700'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
        "
        :aria-current="activeId === demo.id ? 'page' : undefined"
      >
        <span
          class="h-1.5 w-1.5 shrink-0 rounded-full transition-colors"
          :class="activeId === demo.id ? 'bg-blue-600' : 'bg-slate-300 group-hover:bg-slate-400'"
        />
        <span class="min-w-0 flex-1">{{ demo.label }}</span>
        <code
          class="max-w-24 truncate text-[10px] font-normal"
          :class="activeId === demo.id ? 'text-blue-400' : 'text-slate-400'"
        >
          {{ demo.id }}
        </code>
      </RouterLink>
    </nav>
  </section>

  <section
    id="demo-preview"
    ref="previewSection"
    class="min-h-0 min-w-0 flex-1 overflow-auto bg-white px-6 py-6"
  >
    <RouterView />
  </section>

  <section id="demo-controls" class="flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-white">
    <header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4">
      <span class="text-sm font-semibold text-slate-800">参数</span>
      <code v-if="activeId" class="min-w-0 truncate text-[11px] text-slate-400">{{ activeId }}</code>
    </header>
    <div id="demo-controls-body" class="min-h-0 flex-1 overflow-y-auto p-4"></div>
  </section>
  </div>

  <Toast :notices="notice.notices" />
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Toast from '@beacon/Toast.vue'
import Alert from '@beacon/Alert.vue'
import { useNotice } from '@/stores/notice'
import { useAlert } from '@/stores/alert'
import { demos } from './demos'

const route = useRoute()
const notice = useNotice()
const alert = useAlert()
const activeId = computed(() => String(route.params.id ?? ''))
const previewSection = ref<HTMLElement | null>(null)

watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    previewSection.value?.scrollTo({ top: 0 })
  },
)
</script>

<style>
#app {
  display: flex;
  flex-direction: row;
  position: relative;
}
</style>

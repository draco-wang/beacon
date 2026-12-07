<template>
  <div ref="rootElement" class="relative flex h-full justify-center overflow-hidden">
    <div
      v-if="isMobile"
      class="relative z-[1] mx-auto flex h-full w-full flex-col bg-white text-[inherit]"
      :style="{ maxWidth: `${desktopMobileThreshold}px` }"
    >
      <ResponsiveSubpageNav
        v-if="showSubpageNav"
        :title="subpageTitle"
        :back-text="subpageBackText"
        @back="emit('subpage-back')"
      />

      <main
        class="min-h-0 min-w-0 flex-1 overscroll-contain touch-pan-y box-border [-webkit-overflow-scrolling:touch]"
        :class="contentScroll ? 'overflow-y-auto' : 'overflow-hidden'"
      >
        <slot :is-mobile="isMobile" />
      </main>

      <nav
        v-if="showNavigation"
        class="relative z-[1000] box-border flex shrink-0 border-t border-white/10 bg-[#333] px-4 pt-2 pb-[calc(8px+env(safe-area-inset-bottom,0px))] shadow-[0_-2px_8px_rgba(0,0,0,0.12)]"
        aria-label="主导航"
      >
        <slot name="mobile-tab-bar" />
      </nav>
    </div>

    <div v-else class="flex h-full w-full flex-col bg-white">
      <div class="flex min-h-0 flex-1">
        <aside
          v-if="showNavigation"
          class="box-border flex shrink-0 flex-col overflow-visible border-r border-slate-200 bg-[#f8fafc]"
          :style="sidebarStyle"
        >
          <slot name="desktop-sidebar" />
          <div
            v-if="$slots['desktop-sidebar-footer']"
            class="mt-auto shrink-0"
            :style="sidebarFooterStyle"
          >
            <slot name="desktop-sidebar-footer" />
          </div>
        </aside>

        <main class="flex min-h-0 min-w-0 flex-1 flex-col">
          <ResponsiveSubpageNav
            v-if="showSubpageNav"
            :title="subpageTitle"
            :back-text="subpageBackText"
            @back="emit('subpage-back')"
          />
          <div class="min-h-0 min-w-0 flex-1" :class="contentScroll ? 'overflow-auto' : 'overflow-hidden'">
            <slot :is-mobile="isMobile" />
          </div>
        </main>
      </div>
    </div>

    <slot name="overlay" />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ResponsiveSubpageNav from './ResponsiveSubpageNav.vue'

const props = withDefaults(
  defineProps<{
    desktopMobileThreshold?: number
    showNavigation?: boolean
    showSubpageNav?: boolean
    subpageTitle?: string
    subpageBackText?: string
    contentScroll?: boolean
    sidebarPaddingX?: number
    sidebarFooterPaddingY?: number
  }>(),
  {
    desktopMobileThreshold: 750,
    showNavigation: true,
    showSubpageNav: false,
    subpageTitle: '',
    subpageBackText: '返回',
    contentScroll: true,
    sidebarPaddingX: 0,
    sidebarFooterPaddingY: 0,
  },
)

const emit = defineEmits<{
  (e: 'subpage-back'): void
}>()

const isMobile = ref(false)
const rootElement = ref<HTMLElement | null>(null)
let resizeObserver: ResizeObserver | null = null
let resizeListener: (() => void) | null = null

const sidebarStyle = computed(() => ({
  paddingLeft: `${props.sidebarPaddingX}px`,
  paddingRight: `${props.sidebarPaddingX}px`,
}))

const sidebarFooterStyle = computed(() => ({
  paddingTop: `${props.sidebarFooterPaddingY}px`,
  paddingBottom: `${props.sidebarFooterPaddingY}px`,
}))

const measureWidth = () => {
  const width = rootElement.value?.clientWidth
  if (width == null || width <= 0) return
  isMobile.value = width <= props.desktopMobileThreshold
}

onMounted(() => {
  if (!rootElement.value) return
  measureWidth()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(measureWidth)
    resizeObserver.observe(rootElement.value)
    return
  }
  resizeListener = measureWidth
  window.addEventListener('resize', resizeListener)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  if (resizeListener) {
    window.removeEventListener('resize', resizeListener)
    resizeListener = null
  }
})

watch(() => props.desktopMobileThreshold, measureWidth)
</script>

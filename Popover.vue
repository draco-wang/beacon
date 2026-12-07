<template>
  <span ref="triggerRef" class="pop-trigger">
    <slot name="trigger" />
  </span>

  <!-- 面板挂到 body 下并用 fixed 定位：避免被父级 overflow 裁剪、或父级层叠上下文压住 -->
  <Teleport to="body">
    <div v-if="props.open" ref="panelRef" class="pop-panel" :style="panelStyle">
      <button
        v-if="props.closable"
        type="button"
        class="pop-close"
        aria-label="关闭"
        @click="emit('close')"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
      <slot />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/**
 * 通用浮层定位容器。
 *
 * - 触发元素（trigger 插槽，通常是 input/按钮）保留在原位置；
 *   面板通过 Teleport 挂到 body，用 fixed 定位到触发元素的下方/右侧/左侧，
 *   因此不会被父级的 overflow 裁剪，也不会受父级层叠上下文影响；
 * - `zIndex` 默认 2000（较大，能盖住常规模态框）；
 * - 面板显隐由使用方通过 `open` 控制；点击面板外部不会自动关闭。
 */
const props = withDefaults(
  defineProps<{
    open?: boolean
    placement?: 'bottom' | 'top' | 'right' | 'left'
    align?: 'start' | 'center' | 'end'
    zIndex?: number
    /** 为 true 时，点击触发器与面板之外会 emit('outside')（下拉类组件用）。 */
    closeOnOutside?: boolean
    /** 为 true 时，面板右上角显示关闭按钮，点击 emit('close')。 */
    closable?: boolean
  }>(),
  {
    open: false,
    placement: 'bottom',
    align: 'start',
    zIndex: 2000,
    closeOnOutside: false,
    closable: false,
  },
)

const emit = defineEmits<{ (e: 'outside'): void; (e: 'close'): void }>()

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const pos = ref<{ top: number; left: number }>({ top: 0, left: 0 })

function onDocMouseDown(e: MouseEvent) {
  if (!props.open || !props.closeOnOutside) return
  const target = e.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  emit('outside')
}

const panelStyle = computed(() => ({
  position: 'fixed' as const,
  top: `${pos.value.top}px`,
  left: `${pos.value.left}px`,
  zIndex: String(props.zIndex),
}))

function updatePosition() {
  const trigger = triggerRef.value
  const panel = panelRef.value
  if (!trigger || !panel) return

  const gap = 6
  const anchor = (trigger.firstElementChild as HTMLElement | null) ?? trigger
  const r = anchor.getBoundingClientRect()
  const pw = panel.offsetWidth
  const ph = panel.offsetHeight

  let top = 0
  let left = 0
  if (props.placement === 'right') {
    top = props.align === 'center'
      ? r.top + (r.height - ph) / 2
      : props.align === 'end'
        ? r.bottom - ph
        : r.top
    left = r.right + gap
  } else if (props.placement === 'left') {
    top = props.align === 'center'
      ? r.top + (r.height - ph) / 2
      : props.align === 'end'
        ? r.bottom - ph
        : r.top
    left = r.left - pw - gap
  } else if (props.placement === 'top') {
    top = r.top - ph - gap
    left = props.align === 'center'
      ? r.left + (r.width - pw) / 2
      : props.align === 'end'
        ? r.right - pw
        : r.left
  } else {
    top = r.bottom + gap
    left = props.align === 'center'
      ? r.left + (r.width - pw) / 2
      : props.align === 'end'
        ? r.right - pw
        : r.left
  }

  // 兜底：不超出视口（避免贴边被裁）
  top = Math.min(top, window.innerHeight - ph - 8)
  top = Math.max(8, top)
  left = Math.min(left, window.innerWidth - pw - 8)
  left = Math.max(8, left)

  pos.value = { top, left }
}

async function reposition() {
  await nextTick()
  updatePosition()
}

watch(
  () => [props.open, props.placement, props.align],
  () => {
    if (props.open) void reposition()
  },
)

onMounted(() => {
  // capture=true 以便捕获内部滚动容器的滚动
  document.addEventListener('scroll', updatePosition, true)
  window.addEventListener('resize', updatePosition)
  document.addEventListener('mousedown', onDocMouseDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
  document.removeEventListener('mousedown', onDocMouseDown)
})

defineExpose({ reposition })
</script>

<style scoped>
.pop-trigger {
  display: contents;
}

.pop-panel {
  box-sizing: border-box;
}

.pop-close {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  z-index: 1;
  display: inline-flex;
  width: 1.75rem;
  height: 1.75rem;
  align-items: center;
  justify-content: center;
  border: 0;
  padding: 0;
  border-radius: 9999px;
  background: transparent;
  color: var(--ws-color-text-muted, #64748b);
  cursor: pointer;
}

.pop-close:hover {
  background: var(--ws-color-surface-muted, #f1f5f9);
  color: var(--ws-color-text, #0f172a);
}
</style>

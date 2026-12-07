<template>
  <div
    v-bind="$attrs"
    class="bt-root"
    :class="{
      'bt-middle-scrolling': middleScrolling,
      'bt-column-resizing': columnResizing,
      'bt-resizable': props.resizable,
    }"
  >
    <div
      ref="viewportRef"
      class="bt-viewport"
      :class="props.viewportClass"
      @auxclick="handleAuxClick"
      @mousedown="handleMouseDown"
    >
      <table
        class="bt-table"
        :class="[props.tableClass, { 'bt-sticky-header': props.stickyHeader }]"
        :style="tableStyle"
      >
        <colgroup>
          <slot name="columns" />
        </colgroup>
        <thead>
          <slot name="header" />
        </thead>
        <tbody>
          <slot name="body" />
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    minWidth?: number | string
    minColumnWidth?: number
    stickyHeader?: boolean
    headerBackground?: string
    resizable?: boolean
    tableClass?: string
    viewportClass?: string
  }>(),
  {
    minWidth: '100%',
    minColumnWidth: 48,
    stickyHeader: true,
    headerBackground: '#fff',
    resizable: false,
    tableClass: '',
    viewportClass: '',
  },
)

const emit = defineEmits<{
  (
    event: 'column-resize',
    value: { index: number; key?: string; width: number },
  ): void
}>()

const viewportRef = ref<HTMLDivElement | null>(null)
const middleScrolling = ref(false)
const columnResizing = ref(false)
let startY = 0
let startScrollTop = 0
let resizeColumn: HTMLTableColElement | null = null
let resizeTable: HTMLTableElement | null = null
let resizeColumnIndex = -1
let resizeStartX = 0
let resizeStartWidth = 0

const tableStyle = computed(() => ({
  width: '100%',
  minWidth: typeof props.minWidth === 'number' ? `${props.minWidth}px` : props.minWidth,
  '--bt-header-background': props.headerBackground,
}))

function handleAuxClick(event: MouseEvent) {
  if (event.button === 1) event.preventDefault()
}

function handleMouseDown(event: MouseEvent) {
  const viewport = viewportRef.value
  if (!viewport) return
  if (event.button === 0 && props.resizable) {
    startColumnResize(event)
    return
  }
  if (event.button !== 1) return
  event.preventDefault()
  middleScrolling.value = true
  startY = event.clientY
  startScrollTop = viewport.scrollTop
  window.addEventListener('mousemove', handleMiddleMove)
  window.addEventListener('mouseup', stopMiddleScroll)
  window.addEventListener('blur', stopMiddleScroll)
}

function handleMiddleMove(event: MouseEvent) {
  const viewport = viewportRef.value
  if (!viewport || !(event.buttons & 4)) {
    stopMiddleScroll()
    return
  }
  event.preventDefault()
  viewport.scrollTop = startScrollTop + (event.clientY - startY)
}

function stopMiddleScroll() {
  middleScrolling.value = false
  window.removeEventListener('mousemove', handleMiddleMove)
  window.removeEventListener('mouseup', stopMiddleScroll)
  window.removeEventListener('blur', stopMiddleScroll)
}

function startColumnResize(event: MouseEvent) {
  const viewport = viewportRef.value
  const target = event.target as HTMLElement | null
  const headerCell = target?.closest('th')
  if (!viewport || !headerCell) return
  const rect = headerCell.getBoundingClientRect()
  if (rect.right - event.clientX > 8) return
  const headerRow = headerCell.parentElement
  const table = viewport.querySelector('table')
  if (!headerRow || !table) return
  const index = Array.from(headerRow.children).indexOf(headerCell)
  const col = table.querySelectorAll<HTMLTableColElement>('colgroup > col')[index]
  if (!col) return
  event.preventDefault()
  columnResizing.value = true
  resizeColumn = col
  resizeTable = table
  resizeColumnIndex = index
  resizeStartX = event.clientX
  resizeStartWidth = headerCell.getBoundingClientRect().width
  window.addEventListener('mousemove', handleColumnResizeMove)
  window.addEventListener('mouseup', stopColumnResize)
  window.addEventListener('blur', stopColumnResize)
}

function handleColumnResizeMove(event: MouseEvent) {
  if (!(event.buttons & 1) || !resizeColumn || !resizeTable) {
    stopColumnResize()
    return
  }
  event.preventDefault()
  const width = Math.max(props.minColumnWidth, resizeStartWidth + event.clientX - resizeStartX)
  resizeColumn.style.width = `${width}px`
  const totalWidth = Array.from(
    resizeTable.querySelectorAll<HTMLTableColElement>('colgroup > col'),
  ).reduce((total, col) => total + (Number.parseFloat(col.style.width) || col.getBoundingClientRect().width), 0)
  resizeTable.style.minWidth = `${totalWidth}px`
  emit('column-resize', {
    index: resizeColumnIndex,
    key: resizeColumn.dataset.key,
    width: Math.round(width),
  })
}

function stopColumnResize() {
  columnResizing.value = false
  resizeColumn = null
  resizeTable = null
  resizeColumnIndex = -1
  window.removeEventListener('mousemove', handleColumnResizeMove)
  window.removeEventListener('mouseup', stopColumnResize)
  window.removeEventListener('blur', stopColumnResize)
}

function scrollTo(options: ScrollToOptions) {
  viewportRef.value?.scrollTo(options)
}

defineExpose({ scrollTo })

onBeforeUnmount(() => {
  stopMiddleScroll()
  stopColumnResize()
})
</script>

<style scoped>
.bt-root {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.bt-viewport {
  width: 100%;
  min-width: 0;
  min-height: 0;
  flex: 1;
  overflow: scroll;
  overscroll-behavior: contain;
  scrollbar-color: #94a3b8 #e2e8f0;
  scrollbar-width: thin !important;
}

.bt-viewport::-webkit-scrollbar {
  display: block !important;
  width: 10px !important;
  height: 10px !important;
  appearance: none;
  background: #e2e8f0;
}

.bt-viewport::-webkit-scrollbar-track {
  background: #e2e8f0;
}

.bt-viewport::-webkit-scrollbar-thumb {
  border: 2px solid #e2e8f0;
  border-radius: 9999px;
  background: #94a3b8;
}

.bt-viewport::-webkit-scrollbar-thumb:hover {
  background: #64748b;
}

.bt-viewport::-webkit-scrollbar-corner {
  background: #e2e8f0;
}

.bt-table {
  width: 100%;
}

.bt-table :deep(thead th),
.bt-table :deep(tbody td) {
  padding-right: 4px;
  padding-left: 4px;
}

.bt-table :deep(thead th) {
  background: var(--bt-header-background, #fff);
}

.bt-table.bt-sticky-header :deep(thead th) {
  position: sticky;
  top: 0;
  z-index: 3;
}

.bt-resizable :deep(thead th) {
  position: relative;
}

.bt-resizable :deep(thead th)::after {
  position: absolute;
  top: 6px;
  right: -4px;
  bottom: 6px;
  z-index: 2;
  width: 8px;
  border-radius: 9999px;
  background: rgba(148, 163, 184, 0.28);
  content: '';
  cursor: col-resize;
}

.bt-resizable :deep(thead th:hover)::after {
  background: rgba(148, 163, 184, 0.45);
}

.bt-column-resizing,
.bt-column-resizing * {
  cursor: col-resize !important;
  user-select: none;
}

.bt-middle-scrolling,
.bt-middle-scrolling * {
  cursor: ns-resize !important;
  user-select: none;
}
</style>

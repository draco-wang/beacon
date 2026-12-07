<template>
  <Teleport to="body">
    <div class="m-overlay">
      <div class="m-panel" :class="props.panelClass">
        <button
          v-if="props.showClose"
          type="button"
          class="m-close"
          aria-label="关闭"
          @click="emit('close')"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div class="m-body" :class="props.bodyClass">
          <slot />
        </div>

        <div v-if="$slots.footer" class="m-footer">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
/**
 * 通用模态框。
 *
 * 行为：点击遮罩（模态框外侧）不会关闭，只能通过右上角关闭按钮触发 `close`。
 * 没有 header / 标题，内容放进默认插槽，可选 footer 插槽。
 * 样式自带 scoped CSS，不依赖宿主 tailwind。
 */
const props = withDefaults(
  defineProps<{
    /** 是否显示右上角浮动关闭按钮。 */
    showClose?: boolean
    /** 追加到面板的类名。 */
    panelClass?: string
    /** 追加到内容区的类名。 */
    bodyClass?: string
  }>(),
  {
    showClose: true,
    panelClass: '',
    bodyClass: '',
  },
)

const emit = defineEmits<{ (e: 'close'): void }>()
</script>

<style scoped>
.m-overlay {
  position: fixed;
  inset: 0;
  z-index: 1300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: var(--ws-color-overlay, rgba(0, 0, 0, 0.4));
}

.m-panel {
  position: relative;
  display: flex;
  min-width: 0;
  max-height: calc(100vh - 2rem);
  flex-direction: column;
  overflow: hidden;
  padding: 2.5rem 2.5rem 1.5rem;
  border-radius: 0.75rem;
  background: var(--ws-color-surface, #fff);
  box-shadow:
    0 20px 25px -5px var(--ws-shadow-color),
    0 8px 10px -6px var(--ws-shadow-color);
}

.m-close {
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

.m-close:hover {
  background: var(--ws-color-surface-muted, #f1f5f9);
  color: var(--ws-color-text, #0f172a);
}

.m-body {
  min-width: 0;
  min-height: 0;
  flex: 1;
  overflow-y: auto;
}


.m-footer {
  margin-top: 1.5rem;
}

/*
 * 手机 Web：弹窗保持水平和垂直居中，并占满可用宽度，
 * 避免固定桌面内边距和内容宽度在窄屏上造成横向溢出。
 */
@media (max-width: 750px) {
  .m-overlay {
    align-items: center;
    padding: 0.75rem;
    padding:
      0.75rem
      max(0.75rem, env(safe-area-inset-right))
      max(0.75rem, env(safe-area-inset-bottom))
      max(0.75rem, env(safe-area-inset-left));
  }

  .m-panel {
    width: 100%;
    max-width: 32rem;
    max-height: calc(100dvh - 1.5rem);
    padding: 2.25rem 1.25rem 1rem;
    border-radius: 1rem;
  }
}
</style>

<template>
  <Teleport to="body">
    <div class="notice-host">
      <div
        v-for="n in props.notices"
        :key="n.id"
        role="status"
        class="notice-item"
        :class="`notice-${n.variant}`"
      >
        <p class="notice-msg">{{ n.message }}</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import type { NoticeItem } from './toast-types'

/**
 * 全局 Toast 展示层。
 *
 * 只负责渲染：数据由使用方通过 props（notices）传入，
 * 因此模板只依赖 props，可放在工程外的 beacon。
 * 样式自带 scoped CSS，不依赖宿主 tailwind content。
 *
 * 通知状态（store）因依赖 pinia，无法放在工程外（外部目录解析不到 node_modules），
 * 由各工程用自己的 pinia store 维护，仅共用这里的类型（./types）与展示。
 */
const props = withDefaults(
  defineProps<{
    notices?: NoticeItem[]
  }>(),
  {
    notices: () => [],
  },
)
</script>

<style scoped>
.notice-host {
  position: fixed;
  top: 4.5rem;
  left: 0;
  right: 0;
  z-index: var(--ws-z-notice, 4000);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1rem;
  pointer-events: none;
}

.notice-item {
  pointer-events: auto;
  display: flex;
  max-width: 100%;
  align-items: center;
  justify-content: center;
  border-radius: 1rem;
  padding: 0.625rem 1rem;
  font-size: 0.875rem;
  color: var(--ws-color-surface, #fff);
  box-shadow:
    0 10px 15px -3px var(--ws-shadow-color),
    0 4px 6px -4px var(--ws-shadow-color);
  animation: notice-in 0.3s ease-out;
}

.notice-success {
  background: var(--ws-notice-success, rgba(5, 150, 105, 0.95));
}

.notice-error {
  background: var(--ws-notice-error, rgba(220, 38, 38, 0.95));
}

.notice-warning {
  background: var(--ws-notice-warning, rgba(245, 158, 11, 0.95));
}

.notice-info {
  background: var(--ws-notice-info, rgba(37, 99, 235, 0.95));
}

.notice-msg {
  margin: 0;
  min-width: 0;
  overflow-wrap: break-word;
}

@keyframes notice-in {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>

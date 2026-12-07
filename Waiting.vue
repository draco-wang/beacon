<template>
  <Teleport to="body">
    <div class="waiting-overlay">
      <div class="waiting-panel">
        <span class="waiting-spinner" />
        <p v-if="text" class="waiting-text">{{ text }}</p>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    text?: string
  }>(),
  {
    text: '处理中...',
  },
)
</script>

<style scoped>
.waiting-overlay {
  position: fixed;
  inset: 0;
  z-index: 1400;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ws-color-overlay, rgba(0, 0, 0, 0.4));
  cursor: wait;
}

.waiting-panel {
  display: flex;
  min-width: 10rem;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem 2rem;
  border-radius: 0.75rem;
  background: var(--ws-color-surface, #fff);
  box-shadow:
    0 20px 25px -5px var(--ws-shadow-color),
    0 8px 10px -6px var(--ws-shadow-color);
}

.waiting-spinner {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 9999px;
  border: 3px solid var(--ws-color-border, #e2e8f0);
  border-top-color: var(--ws-color-primary, #2563eb);
  animation: waiting-spin 0.8s linear infinite;
}

.waiting-text {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ws-color-text, #0f172a);
}

@keyframes waiting-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

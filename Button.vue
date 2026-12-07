<template>
  <button class="btn" :class="[`btn-v-${props.variant}`, `btn-s-${props.size}`]">
    <slot />
  </button>
</template>

<script setup lang="ts">
/**
 * 通用按钮。
 *
 * 自带样式，不依赖 tailwind / class-variance-authority；
 * API：`variant` / `size`，其余属性（type、disabled、onClick、class 等）由 $attrs 落到根 <button> 上。
 */
const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'destructive' | 'outline' | 'ghost' | 'link'
    size?: 'default' | 'sm' | 'lg' | 'icon'
  }>(),
  {
    variant: 'default',
    size: 'default',
  },
)
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.15s,
    color 0.15s,
    border-color 0.15s;
}

.btn:disabled {
  opacity: 0.5;
  pointer-events: none;
}

.btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--ws-color-primary-soft, #bfdbfe);
}

/* —— 尺寸 —— */
.btn-s-default {
  height: 2.5rem;
  padding: 0 1rem;
}
.btn-s-sm {
  height: 2.25rem;
  padding: 0 0.75rem;
}
.btn-s-lg {
  height: 2.75rem;
  padding: 0 2rem;
}
.btn-s-icon {
  height: 2.5rem;
  width: 2.5rem;
  padding: 0;
}

/* —— 变体 —— */
.btn-v-default {
  background: var(--ws-color-primary, #2563eb);
  color: var(--ws-color-surface, #fff);
}
.btn-v-default:hover {
  background: var(--ws-color-primary-hover, #1d4ed8);
}

.btn-v-destructive {
  background: var(--ws-color-danger, #ef4444);
  color: var(--ws-color-surface, #fff);
}
.btn-v-destructive:hover {
  background: var(--ws-color-danger-hover, #dc2626);
}

.btn-v-outline {
  background: var(--ws-color-surface, #fff);
  color: var(--ws-color-text, #0f172a);
  border-color: var(--ws-color-border, #e2e8f0);
}
.btn-v-outline:hover {
  background: var(--ws-color-surface-muted, #f1f5f9);
}

.btn-v-ghost {
  background: transparent;
  color: var(--ws-color-text, #0f172a);
}
.btn-v-ghost:hover {
  background: var(--ws-color-surface-muted, #f1f5f9);
}

.btn-v-link {
  background: transparent;
  color: var(--ws-color-primary, #2563eb);
}
.btn-v-link:hover {
  text-decoration: underline;
}
</style>

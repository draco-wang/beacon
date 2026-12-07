<template>
  <div class="alert-host">
    <div
      v-for="item in props.alerts"
      :key="item.id"
      role="alert"
      class="alert-item"
      :class="`alert-${item.variant}`"
    >
      <p class="alert-msg">
        <span class="alert-message">
          <template v-for="(token, index) in parseMessage(item.message)" :key="index">
            <a
              v-if="token.type === 'link'"
              :href="token.url"
              target="_blank"
              rel="noopener noreferrer"
              class="alert-link"
            >
              {{ token.text }}
            </a>
            <template v-else>{{ token.text }}</template>
          </template>
        </span>
      </p>

      <button
        type="button"
        aria-label="关闭提示"
        class="alert-close"
        @click="props.onDismiss?.(item.id)"
      >
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AlertItem } from './alert-types'

type AlertMessageToken =
  | { type: 'text'; text: string }
  | { type: 'link'; text: string; url: string }

const MARKDOWN_LINK_PATTERN =
  /\[([^\]\n]{1,80})\]\s*\(\s*(?:<(https?:\/\/[^\s<>]{1,2048})>|(https?:\/\/[^\s)]{1,2048}))\s*\)/gi

const parseMessage = (message: string): AlertMessageToken[] => {
  const tokens: AlertMessageToken[] = []
  let start = 0
  let match: RegExpExecArray | null
  MARKDOWN_LINK_PATTERN.lastIndex = 0

  while ((match = MARKDOWN_LINK_PATTERN.exec(message)) !== null) {
    if (match.index > start) {
      tokens.push({ type: 'text', text: message.slice(start, match.index) })
    }
    tokens.push({ type: 'link', text: match[1], url: match[2] || match[3] })
    start = match.index + match[0].length
  }

  if (start < message.length) {
    tokens.push({ type: 'text', text: message.slice(start) })
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', text: message }]
}

/**
 * 顶部全局 Alert 展示层：常驻不自动消失，需手动关闭。
 * 数据与关闭操作由使用方通过 props（alerts / onDismiss）传入。
 */
const props = withDefaults(
  defineProps<{
    alerts?: AlertItem[]
    onDismiss?: (id: number) => void
  }>(),
  {
    alerts: () => [],
    onDismiss: undefined,
  },
)
</script>

<style scoped>
.alert-host {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 100%;
}

.alert-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 3rem;
  border: 0;
  background: var(--ws-color-primary, #2563eb);
  color: var(--ws-color-surface, #fff);
  box-shadow:
    0 10px 15px -3px var(--ws-shadow-color),
    0 4px 6px -4px var(--ws-shadow-color);
  animation: alert-in 0.2s ease-out;
}

.alert-success {
  background: var(--ws-color-success, #16a34a);
}

.alert-warning {
  background: var(--ws-color-warning, #d97706);
}

.alert-error {
  background: var(--ws-color-danger, #ef4444);
}

.alert-info {
  background: var(--ws-color-info, #2563eb);
}

.alert-msg {
  margin: 0;
  min-width: 0;
  max-width: 100%;
  padding: 0 3rem;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--ws-color-surface, #fff);
}

.alert-message {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.alert-close {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  border: 0;
  padding: 0.25rem;
  border-radius: 9999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
}

.alert-close:hover {
  background: rgba(255, 255, 255, 0.2);
  color: var(--ws-color-surface, #fff);
}

.alert-link {
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.16em;
}

@keyframes alert-in {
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

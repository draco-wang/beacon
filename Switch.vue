<template>
  <button
    type="button"
    role="switch"
    class="switch"
    :class="`switch--${props.size}`"
    :aria-checked="checked"
    :disabled="props.disabled"
    :style="{ backgroundColor: checked ? props.activeColor : props.inactiveColor }"
    @click="toggle"
  >
    <span class="switch-knob" :class="{ 'switch-knob--on': checked }" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

/**
 * 开关。
 * 兼容 `v-model` 与 `:model-value` + `@change`。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    activeColor?: string
    inactiveColor?: string
    disabled?: boolean
    size?: 'small' | 'default' | 'large'
  }>(),
  {
    modelValue: false,
    activeColor: '#4f46e5',
    inactiveColor: '#94a3b8',
    disabled: false,
    size: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'change', value: boolean): void
}>()

const checked = computed(() => !!props.modelValue)

function toggle() {
  if (props.disabled) return
  const next = !checked.value
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<style scoped>
.switch {
  position: relative;
  display: inline-flex;
  width: 2.75rem;
  height: 1.5rem;
  flex-shrink: 0;
  align-items: center;
  border: 0;
  border-radius: 9999px;
  padding: 0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.switch:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.switch-knob {
  position: absolute;
  left: 0.125rem;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 9999px;
  background: #fff;
  box-shadow: 0 1px 2px var(--ws-color-switch-off, rgba(0, 0, 0, 0.2));
  transition: transform 0.2s;
}

.switch-knob--on {
  transform: translateX(1.25rem);
}

.switch--small {
  width: 2.25rem;
  height: 1.25rem;
}

.switch--small .switch-knob {
  width: 1rem;
  height: 1rem;
}

.switch--small .switch-knob--on {
  transform: translateX(1rem);
}

.switch--large {
  width: 3.5rem;
  height: 2rem;
}

.switch--large .switch-knob {
  width: 1.75rem;
  height: 1.75rem;
}

.switch--large .switch-knob--on {
  transform: translateX(1.5rem);
}
</style>

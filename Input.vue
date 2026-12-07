<template>
  <input
    ref="inputRef"
    class="input"
    :type="props.type"
    :value="props.modelValue"
    v-bind="$attrs"
    @input="onInput"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'

/**
 * 通用输入框。
 *
 * 自带样式，不依赖 tailwind / cn；支持：
 * - `v-model`（含 `.number` / `.trim` 修饰符，与原生一致）；
 * - `modelValue` + `update:modelValue`；其余属性（placeholder/type/min/max/class 等）由 $attrs 透传。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string | number | null
    type?: string
    /** v-model 修饰符（由编译器注入） */
    modelModifiers?: Record<string, boolean>
  }>(),
  {
    modelValue: '',
    type: 'text',
    modelModifiers: () => ({}),
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
}>()

defineOptions({ inheritAttrs: false })

const inputRef = ref<HTMLInputElement | null>(null)

defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
  select: () => inputRef.value?.select(),
})

function onInput(e: Event) {
  let value: string | number = (e.target as HTMLInputElement).value
  if (props.modelModifiers.trim) value = typeof value === 'string' ? value.trim() : value
  if (props.modelModifiers.number) {
    const n = parseFloat(String(value))
    value = Number.isNaN(n) ? value : n
  }
  emit('update:modelValue', value)
}
</script>

<style scoped>
.input {
  display: block;
  width: 100%;
  height: 2.5rem;
  box-sizing: border-box;
  border: 1px solid var(--ws-color-border, #e2e8f0);
  border-radius: 0.375rem;
  background: var(--ws-color-surface, #fff);
  padding: 0 0.75rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--ws-color-text, #0f172a);
  outline: none;
}

.input::placeholder {
  color: var(--ws-color-text-placeholder, #94a3b8);
}

.input.input:focus-visible {
  outline: none;
  box-shadow: none;
}

.input:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* 去掉 number 输入框原生的上下箭头（统一用自己的步进器/直接输入） */
.input[type='number'] {
  -moz-appearance: textfield;
  appearance: textfield;
}

.input[type='number']::-webkit-outer-spin-button,
.input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

@media (pointer: coarse) {
  .input {
    font-size: 16px;
  }
}
</style>

<template>
  <input
    type="checkbox"
    class="checkbox"
    :checked="checked"
    :disabled="props.disabled"
    @change="onChange"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

/** 复选框。支持 v-model 布尔值。 */
const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
  }>(),
  {
    modelValue: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'change', value: boolean): void
}>()

const checked = computed(() => !!props.modelValue)

function onChange(e: Event) {
  const v = (e.target as HTMLInputElement).checked
  emit('update:modelValue', v)
  emit('change', v)
}
</script>

<style scoped>
.checkbox {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  accent-color: var(--ws-color-indigo, #4f46e5);
  cursor: pointer;
}

.checkbox:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>

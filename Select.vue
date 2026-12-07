<template>
  <Popover
    :open="open"
    close-on-outside
    @outside="onOutside"
  >
    <template #trigger>
      <div class="sel-wrap" :class="$attrs.class" :style="asStyle($attrs.style)">
        <!-- 输入框即筛选框：直接在里面打字过滤，选中后回填 -->
        <Input
          v-model="text"
          :placeholder="props.placeholder"
          :disabled="triggerDisabled"
          :readonly="!props.filterable"
          class="sel-trigger"
          :class="{
            'sel-trigger--readonly': !props.filterable,
            'sel-trigger--invalid': noMatch,
          }"
          style="padding-right: 2rem"
          @focus="onFocus"
          @input="onInput"
        />
        <button
          v-if="props.clearable && hasValue"
          type="button"
          class="sel-clear"
          aria-label="清除"
          @click.stop="clear"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <svg class="sel-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </template>

    <div class="sel-panel">
      <ul class="sel-list">
        <li
          v-for="opt in filtered"
          :key="String(opt.value)"
          class="sel-opt"
          :class="{ 'sel-opt--active': opt.value === effective }"
          @click="pick(opt)"
        >
          {{ opt.label }}
        </li>
        <li v-if="!filtered.length" class="sel-empty">匹配不到任何结果</li>
      </ul>
    </div>
  </Popover>
</template>

<script setup lang="ts">
import { computed, ref, watch, type StyleValue } from 'vue'
import Popover from './Popover.vue'
import Input from './Input.vue'

defineOptions({ inheritAttrs: false })

const asStyle = (value: unknown) => value as StyleValue | undefined

interface SelectOption {
  label: string
  value: string | number
  [key: string]: unknown
}

/**
 * 通用下拉选择（可输入筛选的 combobox）。
 *
 * 触发框直接复用共享 `Input`：输入框本身即搜索框，打字即时过滤选项，选中后回填标签。
 * 兼容两种用法：
 * - `v-model="x"`（emit update:modelValue）；
 * - `:value="x"` + `@change="fn"`（受控值 + 变更回调）。
 * options 形状：`{ label, value }[]`。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string | number | null
    /** 兼容通过 value 传入、change 回传的用法（与 modelValue 二选一）。 */
    value?: string | number | null
    options?: SelectOption[]
    placeholder?: string
    filterable?: boolean
    clearable?: boolean
    disabled?: boolean
  }>(),
  {
    modelValue: undefined,
    value: undefined,
    options: () => [],
    placeholder: '请选择',
    filterable: false,
    clearable: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number | undefined): void
  (e: 'change', value: string | number | undefined): void
}>()

const open = ref(false)

const triggerDisabled = computed(() => props.disabled || props.options.length === 0)

watch(
  () => triggerDisabled.value,
  (disabled) => {
    if (disabled) open.value = false
  },
)

/** modelValue 优先；否则用 value。 */
const effective = computed<string | number | null | undefined>(() =>
  props.modelValue !== undefined ? props.modelValue : props.value,
)

const hasValue = computed(
  () => effective.value !== undefined && effective.value !== null && effective.value !== '',
)

const displayLabel = computed(() => {
  const found = props.options.find((o) => o.value === effective.value)
  return found ? found.label : ''
})

/** 输入框文本：未打开时显示已选标签；打开时可自由输入用于筛选。 */
const text = ref(displayLabel.value)

watch(displayLabel, (label) => {
  if (!open.value) text.value = label
})

const filtered = computed(() => {
  if (!props.filterable) return props.options
  const kw = text.value.trim().toLowerCase()
  // 文本等于当前选中标签（或为空）时展示全部
  if (!kw || kw === displayLabel.value.toLowerCase()) return props.options
  return props.options.filter((o) => String(o.label).toLowerCase().includes(kw))
})

const noMatch = computed(() => {
  if (!props.filterable || !open.value) return false
  const kw = text.value.trim().toLowerCase()
  if (!kw || kw === displayLabel.value.toLowerCase()) return false
  return filtered.value.length === 0
})

function onFocus() {
  if (triggerDisabled.value) return
  open.value = true
}

function onInput() {
  if (triggerDisabled.value || !props.filterable) return
  open.value = true
}

function onOutside() {
  open.value = false
  // 收起时恢复为已选标签（未选中则清空输入，显示 placeholder）
  text.value = displayLabel.value
}

function pick(opt: SelectOption) {
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
  text.value = opt.label
  open.value = false
}

function clear() {
  emit('update:modelValue', undefined)
  emit('change', undefined)
  text.value = ''
  open.value = false
}
</script>

<style scoped>
.sel-wrap {
  position: relative;
  width: 100%;
}

.sel-trigger--readonly {
  cursor: pointer;
}

.sel-trigger.sel-trigger--invalid {
  border-color: var(--ws-color-danger, #ef4444);
}

.sel-arrow {
  position: absolute;
  top: 50%;
  right: 0.625rem;
  transform: translateY(-50%);
  color: var(--ws-color-text-placeholder, #94a3b8);
  pointer-events: none;
}

.sel-clear {
  position: absolute;
  top: 50%;
  right: 1.75rem;
  display: inline-flex;
  transform: translateY(-50%);
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--ws-color-text-placeholder, #94a3b8);
  cursor: pointer;
}

.sel-clear:hover {
  color: var(--ws-color-text-subtle, #475569);
}

.sel-panel {
  min-width: 8rem;
  max-height: 16rem;
  overflow-y: auto;
  border: 1px solid var(--ws-color-border, #e2e8f0);
  border-radius: 0.5rem;
  background: var(--ws-color-surface, #fff);
  box-shadow: 0 18px 48px var(--ws-shadow-popover-color);
  padding: 0.25rem;
  scrollbar-width: none;
}

.sel-panel::-webkit-scrollbar {
  display: none;
}

.sel-list {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.sel-opt {
  border-radius: 0.375rem;
  padding: 0.375rem 0.5rem;
  font-size: 0.8125rem;
  color: var(--ws-color-text-secondary, #334155);
  cursor: pointer;
  white-space: nowrap;
}

.sel-opt:hover {
  background: var(--ws-color-surface-muted, #f1f5f9);
}

.sel-opt--active {
  background: var(--ws-color-primary, #2563eb);
  color: var(--ws-color-surface, #fff);
}

.sel-empty {
  padding: 0.5rem;
  text-align: center;
  font-size: 0.8125rem;
  color: var(--ws-color-text-muted, #64748b);
}
</style>

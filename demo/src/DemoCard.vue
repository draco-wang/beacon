<template>
  <div>
    <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
      <span class="shrink-0 text-sm font-semibold text-slate-800">{{ name }}</span>
      <code v-if="path" class="min-w-0 truncate text-[11px] text-slate-400">{{ path }}</code>
    </div>

    <div class="p-4">
      <slot :params="values" />
    </div>

    <Teleport defer to="#demo-controls-body">
      <div
        v-if="controls.length && showControls"
        class="w-full"
      >
        <div class="flex flex-col gap-3">
          <div v-for="control in controls" :key="control.name" class="flex flex-col gap-1">
            <span class="flex items-baseline gap-1.5 text-xs">
              <span class="shrink-0 text-slate-700">{{ paramLabel(control.name) }}</span>
              <code class="truncate text-[10px] text-slate-400">{{ control.name }}</code>
            </span>
            <Select
              v-if="control.kind === 'enum'"
              v-model="values[control.name]"
              :options="control.options"
            />
            <Switch v-else-if="control.kind === 'boolean'" v-model="values[control.name]" />
            <Input
              v-else-if="control.kind === 'number'"
              v-model.number="values[control.name]"
              type="number"
            />
            <Input v-else v-model="values[control.name]" />
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import Select from '@beacon/Select.vue'
import Switch from '@beacon/Switch.vue'
import Input from '@beacon/Input.vue'
import { componentParams } from '@/lib/params'
import { optionLabel, paramLabel } from '@/lib/param-labels'

type ControlKind = 'enum' | 'boolean' | 'number' | 'string'

interface Control {
  name: string
  type: string
  kind: ControlKind
  options: { label: string; value: string }[]
}

interface ExtraControl {
  name: string
  kind: ControlKind
  options?: string[]
  default?: string
}

const props = withDefaults(
  defineProps<{
    name: string
    path?: string
    showControls?: boolean
    omitParams?: string[]
    enums?: Record<string, string[]>
    extraControls?: ExtraControl[]
  }>(),
  {
    path: '',
    showControls: true,
    omitParams: () => [],
    enums: () => ({}),
    extraControls: () => [],
  },
)

const parsed = computed(() => componentParams(props.path))
const values = reactive<Record<string, unknown>>({})

function unquote(raw: string | undefined): string | undefined {
  if (raw === undefined) return undefined
  const trimmed = raw.trim()
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    return trimmed.slice(1, -1)
  }
  return undefined
}

function controlOf(param: { name: string; type: string; defaultValue?: string }): ControlKind | null {
  const type = param.type.trim()
  if (type === 'boolean') return 'boolean'
  if (type === 'number') return 'number'
  if (/^'[^']*'(\s*\|\s*'[^']*')+$/.test(type)) return 'enum'
  if (type === 'string') return 'string'
  return null
}

const parsedControls = computed<Control[]>(() =>
  parsed.value.flatMap((param) => {
    if (props.omitParams.includes(param.name)) return []

    const forced = props.enums[param.name]
    if (forced) {
      return [
        {
          name: param.name,
          type: param.type,
          kind: 'enum' as const,
          options: forced.map((value) => ({ label: optionLabel(param.name, value), value })),
        },
      ]
    }

    const kind = controlOf(param)
    if (!kind) return []
    const options =
      kind === 'enum'
        ? param.type
            .split('|')
            .map((part) => part.trim().replace(/^'|'$/g, ''))
            .map((value) => ({ label: optionLabel(param.name, value), value }))
        : []
    return [{ name: param.name, type: param.type, kind, options }]
  }),
)

const controls = computed<Control[]>(() => [
  ...parsedControls.value,
  ...props.extraControls.map((control) => ({
    name: control.name,
    type: '',
    kind: control.kind,
    options: (control.options ?? []).map((value) => ({
      label: optionLabel(control.name, value),
      value,
    })),
  })),
])

for (const param of parsed.value) {
  const control = parsedControls.value.find((item) => item.name === param.name)
  if (!control) continue
  const raw = param.defaultValue
  if (control.kind === 'boolean') values[param.name] = raw?.trim() === 'true'
  else if (control.kind === 'number') values[param.name] = Number(raw ?? 0) || 0
  else if (control.kind === 'enum')
    values[param.name] = unquote(raw) ?? control.options[0]?.value ?? ''
  else values[param.name] = unquote(raw) ?? ''
}

for (const control of controls.value) {
  if (control.name in values) continue
  const extra = props.extraControls.find((item) => item.name === control.name)
  const raw = extra?.default
  if (control.kind === 'boolean') values[control.name] = raw === 'true'
  else if (control.kind === 'number') values[control.name] = Number(raw ?? 0) || 0
  else if (control.kind === 'enum') values[control.name] = raw ?? control.options[0]?.value ?? ''
  else values[control.name] = raw ?? ''
}
</script>

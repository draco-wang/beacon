<template>
  <component
    :is="props.panel ? PanelShell : Popover"
    v-bind="props.panel ? {} : { open }"
  >
    <template v-if="!props.panel" #trigger>
      <input
        class="dtp-input"
        type="text"
        :readonly="!props.editable"
        :value="display"
        :placeholder="resolvedPlaceholder"
        v-bind="$attrs"
        @click="toggle"
        @input="onType"
      />
    </template>
    <div
      class="dtp-panel"
      :class="{ 'dtp-panel--inline': props.panel, 'dtp-panel--time': props.type === 'time' }"
    >
      <div class="dtp-fields" :class="`dtp-fields--${effectiveLayout}`">
        <div v-if="props.type !== 'time'" ref="calendarRef" class="rdp">
          <!-- 月份标题 + 年/月翻页 -->
    <div class="rdp-caption">
      <div class="rdp-caption-group">
        <button type="button" class="rdp-button_reset rdp-nav_button" aria-label="上一年" @click="shiftYear(-1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span class="rdp-caption_label">{{ viewMonth.getFullYear() }}年</span>
        <button type="button" class="rdp-button_reset rdp-nav_button" aria-label="下一年" @click="shiftYear(1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
      <div class="rdp-caption-group">
        <button type="button" class="rdp-button_reset rdp-nav_button" aria-label="上个月" @click="shiftMonth(-1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span class="rdp-caption_label">{{ viewMonth.getMonth() + 1 }}月</span>
        <button type="button" class="rdp-button_reset rdp-nav_button" aria-label="下个月" @click="shiftMonth(1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 日期视图 -->
    <table class="rdp-table" role="grid" :aria-label="captionLabel">
      <thead class="rdp-head">
        <tr class="rdp-head_row">
          <th
            v-for="wd in weekdays"
            :key="wd"
            scope="col"
            class="rdp-head_cell"
          >
            {{ wd }}
          </th>
        </tr>
      </thead>
      <tbody class="rdp-tbody">
        <tr v-for="(week, wi) in weeks" :key="wi" class="rdp-row">
          <td
            v-for="day in week"
            :key="day.key"
            class="rdp-cell"
            role="gridcell"
            :aria-selected="day.selected"
          >
            <button
              type="button"
              class="rdp-button_reset rdp-button rdp-day"
              :class="day.classes"
              :disabled="day.disabled"
              :aria-label="day.label"
              @click="pick(day.date)"
            >
              {{ day.date.getDate() }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

        </div>

        <div
          v-if="props.type !== 'date'"
          class="dtp-time"
          :class="{ 'dtp-time--measured': !!timeHeight }"
          :style="timeHeightStyle"
        >
          <div class="dtp-time-head">
            <div class="dtp-time-head-cell">小时</div>
            <div class="dtp-time-head-cell">分钟</div>
            <div v-if="secondsVisible" class="dtp-time-head-cell">秒</div>
          </div>
          <div class="dtp-cols">
            <div ref="hourColRef" class="dtp-col" @scroll="onColScroll">
              <button
                v-for="(h, index) in hourItems"
                :key="index"
                type="button"
                class="dtp-item"
                :class="{ 'dtp-item--active': h === hour }"
                @click="pickHour(h)"
              >
                {{ pad(h) }}
              </button>
            </div>
            <div ref="minuteColRef" class="dtp-col" @scroll="onColScroll">
              <button
                v-for="(m, index) in minuteItems"
                :key="index"
                type="button"
                class="dtp-item"
                :class="{ 'dtp-item--active': m === minute }"
                @click="pickMinute(m)"
              >
                {{ pad(m) }}
              </button>
            </div>
            <div v-if="secondsVisible" ref="secondColRef" class="dtp-col" @scroll="onColScroll">
              <button
                v-for="(s, index) in secondItems"
                :key="index"
                type="button"
                class="dtp-item"
                :class="{ 'dtp-item--active': s === second }"
                @click="pickSecond(s)"
              >
                {{ pad(s) }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!props.panel" class="dtp-actions">
        <button type="button" class="dtp-btn" @click="clear">清除</button>
        <button type="button" class="dtp-btn dtp-btn--primary" @click="close">完成</button>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed, defineComponent, nextTick, onMounted, ref, watch } from 'vue'
import Popover from './Popover.vue'

/**
 * 日期 / 日期时间 / 时间选择器（弹窗式），由 `type` 决定形态：
 * - `type="date"`：只选日期，值格式 `YYYY-MM-DD`；
 * - `type="datetime"`（默认）：日期 + 时间，值格式 `YYYY-MM-DDTHH:mm[:ss]`；
 * - `type="time"`：只选时间，值格式 `HH:mm[:ss]`。
 *
 * 其它行为：
 * - 自带 input，点击弹出面板；`editable=true` 时 input 可直接输入/粘贴；
 * - `disableFuture=true` 禁用未来日期（date / datetime）；
 * - 格式固定：date → `YYYY/MM/DD`，datetime → `YYYY/MM/DD hh:mm:ss`，time → `hh:mm:ss`，显示与绑定值一致；
 * - `displaySeconds=false` 时输入框只显示到分钟（值仍按原格式回传）；
 * - 点击日期或时间即时回传；点击面板外部不关闭，点“完成”或再次点输入框关闭；“清除”清空；
 * - `panel=true` 时直接铺开面板（无 input / 弹层），用于页面内嵌日历。
 */
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: string
    type?: 'date' | 'datetime' | 'time'
    placeholder?: string
    /** input 是否可直接输入（默认只读，仅点击弹出）。 */
    editable?: boolean
    /** 是否禁用未来日期（date / datetime）。 */
    disableFuture?: boolean
    /** 日期与时间的排布：水平（默认）/ 垂直。手机端始终垂直。 */
    layout?: 'horizontal' | 'vertical'
    /** 是否以“直接显示面板”的方式渲染（不渲染 input 与弹层）。 */
    panel?: boolean
    /** 是否显示秒列（默认显示）。 */
    showSeconds?: boolean
    /** 输入框是否显示秒（默认显示）。 */
    displaySeconds?: boolean
  }>(),
  {
    modelValue: '',
    type: 'datetime',
    placeholder: '',
    editable: false,
    disableFuture: false,
    layout: 'horizontal',
    panel: false,
    displaySeconds: true,
  },
)

const PanelShell = defineComponent({
  name: 'DtpPanelShell',
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const pad = (n: number) => String(n).padStart(2, '0')
const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 60 }, (_, i) => i)
const SECONDS = Array.from({ length: 60 }, (_, i) => i)

const repeat3 = (list: number[]) => [...list, ...list, ...list]

const hourItems = repeat3(HOURS)
const minuteItems = repeat3(MINUTES)
const secondItems = repeat3(SECONDS)

/** 排布方向由 layout 属性决定（窄屏由 CSS 强制垂直）。 */
const effectiveLayout = computed(() => (props.layout === 'vertical' ? 'vertical' : 'horizontal'))

const secondsVisible = computed(() => props.type !== 'date' && props.showSeconds)

const resolvedPlaceholder = computed(() => {
  if (props.placeholder) return props.placeholder
  if (props.type === 'date') return '选择日期'
  if (props.type === 'time') return '选择时间'
  return '选择日期时间'
})

function formatTime(h: number, m: number, s: number) {
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

function formatDate(d: Date) {
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`
}

function formatValue(d: Date | undefined, clock: string) {
  if (props.type === 'time') return clock
  if (!d) return ''
  if (props.type === 'date') return formatDate(d)
  return `${formatDate(d)} ${clock}`
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const dateDisabled = computed<((d: Date) => boolean) | undefined>(() => {
  if (!props.disableFuture) return undefined
  const today = startOfDay(new Date()).getTime()
  return (d: Date) => startOfDay(d).getTime() > today
})

function parse(value: string | undefined) {
  const raw = value ?? ''
  const datetime = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/.exec(raw)
  if (datetime) {
    return {
      date: new Date(Number(datetime[1]), Number(datetime[2]) - 1, Number(datetime[3])),
      h: Number(datetime[4]),
      m: Number(datetime[5]),
      s: datetime[6] != null ? Number(datetime[6]) : 0,
    }
  }
  const day = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/.exec(raw)
  if (day) {
    return {
      date: new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])),
      h: 0,
      m: 0,
      s: 0,
    }
  }
  const clock = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(raw)
  if (clock) {
    return {
      date: undefined as Date | undefined,
      h: Number(clock[1]),
      m: Number(clock[2]),
      s: clock[3] != null ? Number(clock[3]) : 0,
    }
  }
  return null
}

const open = ref(false)
const initial = parse(props.modelValue)
const date = ref<Date | undefined>(initial?.date)
const time = ref<string>(initial ? formatTime(initial.h, initial.m, initial.s) : formatTime(0, 0, 0))

watch(
  () => props.modelValue,
  (value) => {
    const parsed = parse(value)
    if (parsed) {
      date.value = parsed.date
      time.value = formatTime(parsed.h, parsed.m, parsed.s)
    } else {
      date.value = undefined
      time.value = formatTime(0, 0, 0)
    }
    void nextTick(centerColumns)
  },
)

const display = computed(() => {
  const parsed = parse(props.modelValue)
  if (!parsed) return ''
  const clock = formatTime(parsed.h, parsed.m, parsed.s)
  return formatValue(parsed.date, props.displaySeconds ? clock : clock.slice(0, 5))
})

const hour = computed(() => Number(time.value.split(':')[0] ?? 0))
const minute = computed(() => Number(time.value.split(':')[1] ?? 0))
const second = computed(() => Number(time.value.split(':')[2] ?? 0))

const calendarRef = ref<HTMLElement | null>(null)
const timeHeight = ref('')

const timeHeightStyle = computed(() =>
  props.type === 'datetime' && effectiveLayout.value === 'horizontal' && timeHeight.value
    ? { height: timeHeight.value }
    : undefined,
)

const hourColRef = ref<HTMLElement | null>(null)
const minuteColRef = ref<HTMLElement | null>(null)
const secondColRef = ref<HTMLElement | null>(null)

function centerItem(col: HTMLElement | null, count: number, valueIndex: number) {
  if (!col) return
  const item = col.children[count + valueIndex] as HTMLElement | undefined
  if (!item) return
  const itemTop = item.getBoundingClientRect().top - col.getBoundingClientRect().top + col.scrollTop
  col.scrollTop = Math.max(0, itemTop - (col.clientHeight - item.offsetHeight) / 2)
}

function onColScroll(event: Event) {
  const col = event.target as HTMLElement
  const cycle = col.scrollHeight / 3
  const minTop = Math.floor(cycle)
  const maxTop = Math.ceil(cycle * 2 - col.clientHeight)
  let top = col.scrollTop
  while (top > maxTop) top -= cycle
  while (top < minTop) top += cycle
  if (top !== col.scrollTop) col.scrollTop = top
}

function centerColumns() {
  centerItem(hourColRef.value, HOURS.length, hour.value)
  centerItem(minuteColRef.value, MINUTES.length, minute.value)
  centerItem(secondColRef.value, SECONDS.length, second.value)
}

function syncTimeHeight() {
  if (props.type !== 'datetime' || effectiveLayout.value !== 'horizontal') {
    timeHeight.value = ''
    return
  }
  const height = calendarRef.value?.offsetHeight
  timeHeight.value = height ? `${height}px` : ''
}

watch(open, (value) => {
  if (value) {
    void nextTick(() => {
      centerColumns()
      syncTimeHeight()
    })
  }
})

watch([() => props.type, () => props.panel, effectiveLayout], () => {
  void nextTick(() => {
    centerColumns()
    syncTimeHeight()
  })
})

onMounted(() => {
  void nextTick(() => {
    centerColumns()
    syncTimeHeight()
  })
})

function emitValue() {
  if (props.type === 'time') {
    emit('update:modelValue', time.value)
    return
  }
  if (!date.value) return
  emit('update:modelValue', formatValue(date.value, time.value))
}

function onSelectDate(next: Date | undefined) {
  date.value = next
  if (next) emitValue()
  else emit('update:modelValue', '')
}

function pickHour(h: number) {
  time.value = formatTime(h, minute.value, second.value)
  emitValue()
}

function pickMinute(m: number) {
  time.value = formatTime(hour.value, m, second.value)
  emitValue()
}

function pickSecond(s: number) {
  time.value = formatTime(hour.value, minute.value, s)
  emitValue()
}

/** editable 模式下直接输入/粘贴，按 type 解析并回传。 */
function onType(e: Event) {
  const raw = (e.target as HTMLInputElement).value
  const parsed = parse(raw)
  if (!parsed) return
  time.value = formatTime(parsed.h, parsed.m, parsed.s)
  if (parsed.date) date.value = parsed.date
  if (props.type === 'time') {
    emit('update:modelValue', time.value)
    return
  }
  if (!date.value) return
  emit('update:modelValue', formatValue(date.value, time.value))
}

function clear() {
  date.value = undefined
  time.value = formatTime(0, 0, 0)
  emit('update:modelValue', '')
}

function toggle() {
  open.value = !open.value
}

function close() {
  open.value = false
}
const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六']

const sameDay = (a: Date | null, b: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

/** 当前展示月份（默认：选中日 → 当月）。 */
const viewMonth = ref<Date>(startOfMonth(date.value ?? new Date()))

const weekdays = computed(() => {
  const out: string[] = []
  for (let i = 0; i < 7; i++) {
    out.push(WEEKDAY_LABELS[(1 + i) % 7])
  }
  return out
})

const captionLabel = computed(
  () => `${viewMonth.value.getFullYear()}年${viewMonth.value.getMonth() + 1}月`,
)

interface DayCell {
  key: string
  date: Date
  classes: Record<string, boolean>
  selected: boolean
  disabled: boolean
  label: string
}

const weeks = computed<DayCell[][]>(() => {
  const monthStart = startOfMonth(viewMonth.value)
  const monthEnd = new Date(viewMonth.value.getFullYear(), viewMonth.value.getMonth() + 1, 0)
  const offset = (monthStart.getDay() - 1 + 7) % 7
  const gridStart = new Date(monthStart)
  gridStart.setDate(monthStart.getDate() - offset)

  const selected = date.value ? startOfDay(date.value) : null
  const today = startOfDay(new Date())

  const out: DayCell[][] = []
  const cursor = new Date(gridStart)
  const lastWeekEnd = new Date(monthEnd)
  lastWeekEnd.setDate(monthEnd.getDate() + ((7 - ((monthEnd.getDay() - 1 + 7) % 7) - 1 + 7) % 7))

  while (cursor <= lastWeekEnd) {
    const week: DayCell[] = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(cursor)
      const isOutside = date.getMonth() !== viewMonth.value.getMonth()
      const dayStart = startOfDay(date)
      const isSelected = sameDay(dayStart, selected)

      week.push({
        key: date.toISOString(),
        date,
        classes: {
          'rdp-day_selected': isSelected,
          'rdp-day_today': sameDay(dayStart, today),
          'rdp-day_outside': isOutside,
        },
        selected: isSelected,
        disabled: dateDisabled.value ? dateDisabled.value(date) : false,
        label: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      })
      cursor.setDate(cursor.getDate() + 1)
    }
    out.push(week)
  }
  return out
})

function shiftMonth(delta: number) {
  viewMonth.value = new Date(viewMonth.value.getFullYear(), viewMonth.value.getMonth() + delta, 1)
}

function shiftYear(delta: number) {
  viewMonth.value = new Date(viewMonth.value.getFullYear() + delta, viewMonth.value.getMonth(), 1)
}

function pick(value: Date) {
  const day = startOfDay(value)
  const cur = date.value ? startOfDay(date.value) : null
  onSelectDate(cur && sameDay(cur, day) ? undefined : day)
}

watch(date, (next) => {
  if (next) viewMonth.value = startOfMonth(next)
})
</script>

<style scoped>
.dtp-input {
  display: block;
  width: 100%;
  height: 2.5rem;
  box-sizing: border-box;
  padding: 0 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  background: #fff;
  font-size: 0.875rem;
  color: #0f172a;
  outline: none;
  cursor: pointer;
}

.dtp-input:not([readonly]) {
  cursor: text;
}

.dtp-input::placeholder {
  color: #94a3b8;
}

.dtp-input.dtp-input:focus-visible {
  outline: none;
  box-shadow: none;
}

@media (pointer: coarse) {
  .dtp-input {
    font-size: 16px;
  }
}

.dtp-panel {
  padding: 0.5rem;
  background: #fff;
  max-width: calc(100vw - 2rem);
  box-shadow: 0 18px 48px rgba(15, 35, 56, 0.18);
}

.dtp-panel--time {
  width: 12rem;
  padding: 0;
}

.dtp-panel--inline {
  display: inline-block;
  padding: 0;
  box-shadow: none;
}

.dtp-panel :deep(.rdp) {
  border: 0;
  border-radius: 0;
}

.dtp-fields {
  display: flex;
}

.dtp-fields--horizontal {
  flex-direction: row;
  align-items: stretch;
}

.dtp-fields--vertical {
  flex-direction: column;
}

.dtp-fields :deep(.rdp) {
  --rdp-cell-size: 26px;
  margin: 0;
  width: 18rem;
  flex-shrink: 0;
  padding: 8px;
}

.dtp-time {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  flex: 1;
  min-width: 7rem;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
  border-left: 1px solid #f1f5f9;
  margin-left: 0.25rem;
  padding: 0.5rem;
}

.dtp-panel--time .dtp-time {
  border-left: 0;
  margin-left: 0;
  padding: 0.5rem;
}

.dtp-fields--vertical .dtp-time {
  border-left: 0;
  border-top: 1px solid #f1f5f9;
  margin-left: 0;
  margin-top: 0.25rem;
  padding: 0.5rem;
  height: 12rem;
  flex: 0 0 auto;
}

@media (max-width: 750px) {
  .dtp-fields {
    flex-direction: column;
  }

  .dtp-time {
    border-left: 0;
    border-top: 1px solid #f1f5f9;
    margin-left: 0;
    margin-top: 0.25rem;
    padding: 0.5rem;
    height: 12rem !important;
    flex: 0 0 auto;
  }

  .dtp-cols {
    height: 100%;
    flex: 1 1 0;
  }
}

.dtp-time-head {
  display: flex;
  align-items: stretch;
  gap: 0.75rem;
  flex-shrink: 0;
  padding-bottom: 0.125rem;
  border-bottom: 1px solid #f1f5f9;
}

.dtp-time-head-cell {
  flex: 1;
  text-align: center;
  font-size: 0.6875rem;
  color: #94a3b8;
}

.dtp-cols {
  display: flex;
  align-items: stretch;
  gap: 0.75rem;
  height: 11rem;
  flex: 0 0 auto;
  min-height: 0;
  margin: 0.5rem 0;
}

.dtp-time--measured .dtp-cols {
  height: 100%;
  flex: 1 1 0;
}

.dtp-fields--vertical .dtp-cols {
  height: 100%;
  flex: 1 1 0;
}

.dtp-col {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  overflow-y: auto;
  flex: 1 1 0;
  min-width: 0;
  padding: 0;
  overscroll-behavior: contain;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.dtp-col::-webkit-scrollbar {
  display: none;
}

.dtp-item {
  flex-shrink: 0;
  box-sizing: border-box;
  width: 100%;
  max-width: 3.75rem;
  margin: 0 auto;
  border: 0;
  border-radius: 0.375rem;
  padding: 0.25rem 0.375rem;
  font-size: 0.8125rem;
  color: #334155;
  background: transparent;
  cursor: pointer;
  transition: background-color 0.1s;
}

.dtp-item:hover {
  background: #f1f5f9;
}

.dtp-item--active {
  background: #2563eb;
  color: #fff;
  font-weight: 600;
}

.dtp-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.5rem 0.5rem 0.25rem;
}

.dtp-btn {
  border: 0;
  border-radius: 0.5rem;
  padding: 0.375rem 0.875rem;
  font-size: 0.8125rem;
  color: #475569;
  background: #f1f5f9;
  cursor: pointer;
}

.dtp-btn:hover {
  background: #e2e8f0;
}

.dtp-btn--primary {
  background: #2563eb;
  color: #fff;
}

.dtp-btn--primary:hover {
  background: #1d4ed8;
}


/* react-day-picker v8 样式（原样保留）。
   本项目已迁移到 Vue、不再依赖 react-day-picker，但为保留原有日历外观而沿用其类名与样式。 */
.rdp {
  --rdp-cell-size: 40px;
  --rdp-caption-font-size: 18px;
  --rdp-accent-color: #0000ff;
  --rdp-background-color: #e7edff;
  --rdp-accent-color-dark: #3003e1;
  --rdp-background-color-dark: #180270;
  --rdp-outline: 2px solid var(--rdp-accent-color);
  --rdp-outline-selected: 3px solid var(--rdp-accent-color);
  --rdp-selected-color: #fff;

  margin: 1em;
}

.rdp-vhidden {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
  background: transparent;
  border: 0;
  appearance: none;
  position: absolute !important;
  top: 0;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  overflow: hidden !important;
  clip: rect(1px, 1px, 1px, 1px) !important;
  border: 0 !important;
}

.rdp-button_reset {
  appearance: none;
  position: relative;
  margin: 0;
  padding: 0;
  cursor: default;
  color: inherit;
  background: none;
  font: inherit;
}

.rdp-button_reset:focus-visible {
  outline: none;
}

.rdp-button {
  border: 2px solid transparent;
}

.rdp-button[disabled]:not(.rdp-day_selected) {
  opacity: 0.25;
}

.rdp-button:not([disabled]) {
  cursor: pointer;
}

.rdp-button:focus-visible:not([disabled]) {
  color: inherit;
  background-color: var(--rdp-background-color);
  border: var(--rdp-outline);
}

.rdp-button:hover:not([disabled]):not(.rdp-day_selected) {
  background-color: var(--rdp-background-color);
}

.rdp-table {
  margin: 0;
  max-width: calc(var(--rdp-cell-size) * 7);
  border-collapse: collapse;
}

.rdp-with_weeknumber .rdp-table {
  max-width: calc(var(--rdp-cell-size) * 8);
  border-collapse: collapse;
}

.rdp-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0;
  text-align: left;
}

.rdp-caption-group {
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;
}

.rdp-caption-group .rdp-caption_label {
  font-size: 1rem;
  font-weight: 600;
  padding: 0 0.125rem;
}

.rdp-caption_label {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  margin: 0;
  padding: 0 0.25em;
  white-space: nowrap;
  color: currentColor;
  border: 0;
  border: 2px solid transparent;
  font-family: inherit;
  font-size: var(--rdp-caption-font-size);
  font-weight: bold;
}

.rdp-nav {
  white-space: nowrap;
}

.rdp-nav_button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--rdp-cell-size);
  height: var(--rdp-cell-size);
  padding: 0.25em;
  border-radius: 100%;
}

.rdp-head {
  border: 0;
}

.rdp-head_row,
.rdp-row {
  height: 100%;
}

.rdp-head_cell {
  vertical-align: middle;
  font-size: 0.8125rem;
  font-weight: 700;
  text-align: center;
  height: 100%;
  height: var(--rdp-cell-size);
  padding: 0;
  text-transform: uppercase;
}

.rdp-tbody {
  border: 0;
}

.rdp-cell {
  width: var(--rdp-cell-size);
  height: 100%;
  height: var(--rdp-cell-size);
  padding: 0;
  text-align: center;
}

.rdp-weeknumber,
.rdp-day {
  display: flex;
  overflow: hidden;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--rdp-cell-size);
  max-width: var(--rdp-cell-size);
  height: var(--rdp-cell-size);
  margin: 0;
  border: 2px solid transparent;
  border-radius: 100%;
}

.rdp-day_today:not(.rdp-day_outside) {
  font-weight: bold;
}

.rdp-day_selected,
.rdp-day_selected:focus-visible,
.rdp-day_selected:hover {
  color: var(--rdp-selected-color);
  opacity: 1;
  background-color: var(--rdp-accent-color);
}

.rdp-day_outside {
  opacity: 0.5;
}

.rdp-day_selected:focus-visible {
  outline: var(--rdp-outline);
  outline-offset: 2px;
  z-index: 1;
}


.rdp-table {
  width: 100%;
  max-width: none;
  table-layout: fixed;
}

.rdp-head_cell,
.rdp-cell {
  width: auto;
}

.rdp-day {
  width: 2rem;
  height: 2rem;
  max-width: 2rem;
  margin: 0 auto;
  font-size: 0.8125rem;
}

.rdp-nav_button {
  width: 1.75rem;
  height: 1.75rem;
}
</style>

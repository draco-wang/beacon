import type { Component } from 'vue'
import IconDemo from './IconDemo.vue'
import ButtonDemo from './ButtonDemo.vue'
import InputDemo from './InputDemo.vue'
import SelectDemo from './SelectDemo.vue'
import SwitchDemo from './SwitchDemo.vue'
import CheckboxDemo from './CheckboxDemo.vue'
import DateTimePickerDemo from './DateTimePickerDemo.vue'
import ModalDemo from './ModalDemo.vue'
import PopoverDemo from './PopoverDemo.vue'
import ToastDemo from './ToastDemo.vue'
import AlertDemo from './AlertDemo.vue'
import PaginationDemo from './PaginationDemo.vue'
import TableDemo from './TableDemo.vue'
import HolidayEffectDemo from './HolidayEffectDemo.vue'
import ResponsiveLayoutDemo from './ResponsiveLayoutDemo.vue'
import SmsLoginPanelDemo from './SmsLoginPanelDemo.vue'

export interface ComponentDemo {
  id: string
  label: string
  component: Component
}

export const demos: ComponentDemo[] = [
  { id: 'Icon', label: '图标', component: IconDemo },
  { id: 'Button', label: '按钮', component: ButtonDemo },
  { id: 'Input', label: '输入框', component: InputDemo },
  { id: 'Select', label: '选择器', component: SelectDemo },
  { id: 'Switch', label: '开关', component: SwitchDemo },
  { id: 'Checkbox', label: '复选框', component: CheckboxDemo },
  { id: 'DateTimePicker', label: '日期时间', component: DateTimePickerDemo },
  { id: 'Modal', label: '模态框', component: ModalDemo },
  { id: 'Popover', label: '浮层', component: PopoverDemo },
  { id: 'Toast', label: '轻提示', component: ToastDemo },
  { id: 'Alert', label: '警告', component: AlertDemo },
  { id: 'Pagination', label: '分页', component: PaginationDemo },
  { id: 'Table', label: '表格', component: TableDemo },
  { id: 'HolidayEffect', label: '节日特效', component: HolidayEffectDemo },
  { id: 'ResponsiveLayout', label: '响应式布局', component: ResponsiveLayoutDemo },
  { id: 'SmsLoginPanel', label: '短信登录面板', component: SmsLoginPanelDemo },
]

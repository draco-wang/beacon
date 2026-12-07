import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AlertItem, AlertVariant } from '@beacon/alert-types'

let nextId = 0

export const useAlert = defineStore('alert', () => {
  const alerts = ref<AlertItem[]>([])

  function dismiss(id: number) {
    alerts.value = alerts.value.filter((item) => item.id !== id)
  }

  function push(message: string, variant: AlertVariant = 'info') {
    alerts.value = [...alerts.value, { id: ++nextId, message, variant }]
  }

  return { alerts, push, dismiss }
})

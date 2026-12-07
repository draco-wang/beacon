import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { NoticeItem, NoticeVariant } from '@beacon/toast-types'

export type { NoticeItem, NoticeVariant }

let nextId = 0

export const useNotice = defineStore('notice', () => {
  const notices = ref<NoticeItem[]>([])

  function dismiss(id: number) {
    notices.value = notices.value.filter((n) => n.id !== id)
  }

  function notify(message: string, variant: NoticeVariant = 'info') {
    const id = ++nextId
    notices.value = [...notices.value, { id, message, variant }]
    if (typeof window !== 'undefined') {
      window.setTimeout(() => dismiss(id), 3000)
    }
  }

  return { notices, notify, dismiss }
})

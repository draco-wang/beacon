export type NoticeVariant = 'success' | 'error' | 'warning' | 'info'

export interface NoticeItem {
  id: number
  message: string
  variant: NoticeVariant
}

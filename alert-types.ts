export type AlertVariant = 'success' | 'warning' | 'error' | 'info'

export interface AlertItem {
  id: number
  message: string
  variant: AlertVariant
}

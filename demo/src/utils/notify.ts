import { useNotice } from '../stores/notice'

const notice = () => useNotice()

export const notify = {
  success: (msg: string) => notice().notify(msg, 'success'),
  error: (msg: string) => notice().notify(msg, 'error'),
  warning: (msg: string) => notice().notify(msg, 'warning'),
  info: (msg: string) => notice().notify(msg, 'info'),
}

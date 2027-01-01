import { readonly, shallowRef } from 'vue'

export type ExportRequest =
  /** `shown` are the dates on screen, offered as the first choice */
  { type: 'records'; shown?: { from: string; to: string } } | { type: 'history' }

const request = shallowRef<ExportRequest | null>(null)

/** Opens the CSV export window from anywhere. Rendered once by ExportDialog. */
export function useExport() {
  return {
    request: readonly(request),
    openExport: (options: ExportRequest = { type: 'records' }) => (request.value = options),
    closeExport: () => (request.value = null),
  }
}

import { readonly, shallowRef } from 'vue'

export interface ConfirmOptions {
  title: string
  message: string
  confirmLabel?: string
  /** The thing being acted on */
  detail?: { title: string; description: string; value: string; tone: 'income' | 'expense' }
}

const request = shallowRef<ConfirmOptions | null>(null)
let respond: ((confirmed: boolean) => void) | undefined

/** `if (await confirm({ ... }))` from anywhere. Rendered once by ConfirmDialog. */
export function useConfirm() {
  function confirm(options: ConfirmOptions) {
    respond?.(false)
    request.value = options
    return new Promise<boolean>((resolve) => (respond = resolve))
  }

  function answer(confirmed: boolean) {
    request.value = null
    respond?.(confirmed)
    respond = undefined
  }

  return { request: readonly(request), confirm, answer }
}

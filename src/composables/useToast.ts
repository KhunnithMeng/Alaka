import { readonly, ref } from 'vue'

const message = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

/** One app-wide toast, rendered by AppToast. */
export function useToast() {
  function showToast(text: string, duration = 2500) {
    clearTimeout(timer)
    message.value = text
    timer = setTimeout(() => (message.value = ''), duration)
  }

  return { message: readonly(message), showToast }
}

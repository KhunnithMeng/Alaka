import { readonly, shallowRef } from 'vue'

interface ProgressState {
  phase: 'working' | 'done'
  title: string
}

const SUCCESS_MS = 900

const state = shallowRef<ProgressState | null>(null)

/** Blocks the page while a task runs, then shows a success tick. Rendered by ProgressPopup. */
export function useProgress() {
  /** Resolves after the tick has been shown. If the task fails, closes and rethrows its error. */
  async function runWithProgress<T>(
    titles: { working: string; done: string },
    task: () => Promise<T>,
  ) {
    state.value = { phase: 'working', title: titles.working }
    try {
      const result = await task()
      state.value = { phase: 'done', title: titles.done }
      await new Promise((resolve) => setTimeout(resolve, SUCCESS_MS))
      return result
    } finally {
      state.value = null
    }
  }

  return { state: readonly(state), runWithProgress }
}

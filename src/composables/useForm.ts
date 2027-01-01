import { computed, nextTick, reactive, ref } from 'vue'
import { ServiceError } from '@/services'
import type { Validator } from '@/utils/validators'

type Rules<T> = { [K in keyof T]?: Validator<T[K], T>[] }

type Errors<T> = { [K in keyof T]?: string }

interface FormOptions<T> {
  initial: T
  rules: Rules<T>
  onSubmit: (values: T) => Promise<unknown>
}

/**
 * Form state, validation and submission. Errors first show on submit, then update while typing.
 * Showing them on blur would move the page while the user is clicking the next control.
 */
export function useForm<T extends object>({ initial, rules, onSubmit }: FormOptions<T>) {
  const values = reactive({ ...initial }) as T
  const wasSubmitted = ref(false)
  const isSubmitting = ref(false)
  const submitError = ref('')

  const validationErrors = computed(() => {
    const result: Errors<T> = {}
    for (const key in rules) {
      for (const validate of rules[key] ?? []) {
        const message = validate(values[key], values)
        if (message) {
          result[key] = message
          break
        }
      }
    }
    return result
  })

  const errors = computed<Errors<T>>(() => (wasSubmitted.value ? validationErrors.value : {}))

  async function submit(event: Event) {
    const form = event.currentTarget as HTMLFormElement | null
    if (isSubmitting.value) return
    submitError.value = ''
    wasSubmitted.value = true

    if (Object.keys(validationErrors.value).length > 0) {
      await nextTick()
      form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }

    isSubmitting.value = true
    try {
      await onSubmit({ ...values })
    } catch (error) {
      submitError.value =
        error instanceof ServiceError ? error.message : 'Something went wrong. Please try again.'
    } finally {
      isSubmitting.value = false
    }
  }

  /** Goes back to the initial values, without errors */
  function reset() {
    Object.assign(values, initial)
    wasSubmitted.value = false
    submitError.value = ''
  }

  return { values, errors, submit, reset, isSubmitting, submitError }
}

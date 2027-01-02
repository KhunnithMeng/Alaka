/** Returns an error message, or undefined when the value is valid. */
export type Validator<Value, Values = unknown> = (
  value: Value,
  values: Values,
) => string | undefined

export const required =
  (message: string): Validator<string | boolean> =>
  (value) =>
    (typeof value === 'string' ? value.trim() : value) ? undefined : message

export const email =
  (message = 'Enter a valid email address.'): Validator<string> =>
  (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : message

export const minLength =
  (length: number, message = `Use at least ${length} characters.`): Validator<string> =>
  (value) =>
    value.length >= length ? undefined : message

/** The server cannot use more of a password than this. Some letters take more than one byte. */
export const maxBytes =
  (limit: number, message = 'This password is too long.'): Validator<string> =>
  (value) =>
    new TextEncoder().encode(value).length <= limit ? undefined : message

/** Accepts any country's format, and an empty value. */
export const phone =
  (message = 'Enter a valid phone number.'): Validator<string> =>
  (value) => {
    const text = value.trim()
    const digits = text.replace(/\D/g, '').length
    return !text || (/^\+?[\d\s().-]+$/.test(text) && digits >= 6 && digits <= 15)
      ? undefined
      : message
  }

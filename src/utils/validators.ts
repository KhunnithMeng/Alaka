/** Returns an error message, or undefined when the value is valid. */
export type Validator<Value, Values = unknown> = (value: Value, values: Values) => string | undefined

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

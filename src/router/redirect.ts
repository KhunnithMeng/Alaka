import type { LocationQueryValue } from 'vue-router'

/** Where to go after sign-in. Only paths inside the app are allowed, never another site. */
export function redirectTarget(value: LocationQueryValue | LocationQueryValue[] | undefined) {
  return typeof value === 'string' && /^\/(?![/\\])/.test(value) ? value : '/'
}

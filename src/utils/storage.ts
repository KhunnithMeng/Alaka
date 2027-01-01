// Storage can throw (blocked, full, or holding invalid JSON), and the app should still work.
export function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const value = storage.getItem(key)
    return value === null ? null : (JSON.parse(value) as T)
  } catch {
    return null
  }
}

export function writeJson(storage: Storage, key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value))
  } catch {
    // Not persisted; the in-memory state still applies.
  }
}

export function removeItem(storage: Storage, key: string) {
  try {
    storage.removeItem(key)
  } catch {
    // Nothing to remove when storage is unavailable.
  }
}

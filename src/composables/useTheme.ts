import { computed, ref, watchEffect } from 'vue'
import { readJson, writeJson } from '@/utils/storage'

export type Theme = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'alaka-theme'

const theme = ref<Theme>('light')
const systemIsDark = ref(false)
const resolvedTheme = computed(() =>
  theme.value === 'system' ? (systemIsDark.value ? 'dark' : 'light') : theme.value,
)

/** Call once at startup, before mounting, so the page never flashes the wrong theme. */
export function initTheme() {
  const query = window.matchMedia('(prefers-color-scheme: dark)')
  systemIsDark.value = query.matches
  query.addEventListener('change', (event) => (systemIsDark.value = event.matches))

  const saved = readJson<Theme>(localStorage, STORAGE_KEY)
  if (saved === 'light' || saved === 'dark' || saved === 'system') theme.value = saved
  watchEffect(() => (document.documentElement.dataset.theme = resolvedTheme.value), {
    flush: 'sync',
  })
}

export function useTheme() {
  function setTheme(value: Theme) {
    theme.value = value
    writeJson(localStorage, STORAGE_KEY, value)
  }

  return { theme, resolvedTheme, setTheme }
}

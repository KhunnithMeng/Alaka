import { ref, watchEffect } from 'vue'
import { useSettings } from './useSettings'

/** Call once at startup, after initSettings and before mounting, so the theme never flashes. */
export function initTheme() {
  const settings = useSettings()
  const query = window.matchMedia('(prefers-color-scheme: dark)')
  const systemIsDark = ref(query.matches)
  query.addEventListener('change', (event) => (systemIsDark.value = event.matches))

  watchEffect(
    () => {
      const system = systemIsDark.value ? 'dark' : 'light'
      document.documentElement.dataset.theme =
        settings.theme === 'system' ? system : settings.theme
    },
    { flush: 'sync' },
  )
}

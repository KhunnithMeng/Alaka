import '@fontsource-variable/inter/wght.css'
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { initTheme } from './composables/useTheme'
import router from './router'

initTheme()

createApp(App).use(createPinia()).use(router).mount('#app')

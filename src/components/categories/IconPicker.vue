<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { categoryIcon, categoryIconNames } from '@/components/ui/icons'

const model = defineModel<string>({ required: true })

const COLLAPSED_COUNT = 12
const showAll = ref(false)

const visibleIcons = computed(() => {
  if (showAll.value) return categoryIconNames
  const first = categoryIconNames.slice(0, COLLAPSED_COUNT)
  // Keep the selected icon in view
  return first.includes(model.value) ? first : [...first.slice(0, -1), model.value]
})

const labelOf = (name: string) => name.charAt(0).toUpperCase() + name.slice(1)
</script>

<template>
  <fieldset>
    <legend class="mb-1.5 text-xs font-semibold">Icon</legend>
    <div class="flex flex-wrap gap-2">
      <label v-for="name in visibleIcons" :key="name" class="relative cursor-pointer">
        <input
          v-model="model"
          type="radio"
          name="icon"
          class="peer sr-only"
          :value="name"
          :aria-label="labelOf(name)"
        />
        <span
          class="grid size-9.5 place-items-center rounded-[10px] border-2 border-line peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus"
          :title="labelOf(name)"
        >
          <AppIcon :name="categoryIcon(name)" />
        </span>
      </label>
    </div>
    <button
      type="button"
      class="mt-2 py-1 text-[13px] font-semibold text-link"
      :aria-expanded="showAll"
      @click="showAll = !showAll"
    >
      {{ showAll ? 'Show fewer icons' : 'More icons' }}
    </button>
  </fieldset>
</template>

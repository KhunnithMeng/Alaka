<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { useDismissable } from '@/composables/useDismissable'
import { useSettings } from '@/composables/useSettings'
import { useToday } from '@/composables/useToday'
import { addDays, addMonths, daysInMonth, formatDate, formatMonth, weekdayIndex } from '@/utils/date'
import AppIcon from './AppIcon.vue'
import FormField from './FormField.vue'
import IconButton from './IconButton.vue'

const props = defineProps<{
  label: string
  /** Earliest and latest dates that can be picked, YYYY-MM-DD */
  min?: string
  max?: string
  error?: string
  required?: boolean
  pill?: boolean
  /** Push the content below down instead of covering it. For small windows, which would cut it off. */
  inline?: boolean
}>()

/** YYYY-MM-DD, or an empty string */
const model = defineModel<string>({ required: true })

const settings = useSettings()
const weekdays = computed(() =>
  settings.weekStart === 'monday'
    ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
    : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
)
const today = useToday()
const root = useTemplateRef('root')
const grid = useTemplateRef('grid')
const isOpen = ref(false)
/** The day that Tab and the arrow keys act on. Its month is the one shown. */
const activeDate = ref(today.value)

const days = computed(() => daysInMonth(activeDate.value))
const isAllowed = (date: string) =>
  (!props.min || date >= props.min) && (!props.max || date <= props.max)
const hasPreviousMonth = computed(() => isAllowed(addDays(days.value[0]!, -1)))
const hasNextMonth = computed(() => isAllowed(addDays(days.value.at(-1)!, 1)))

function clamp(date: string) {
  if (props.min && date < props.min) return props.min
  if (props.max && date > props.max) return props.max
  return date
}

function focusTrigger() {
  root.value?.querySelector<HTMLElement>('[data-trigger]')?.focus()
}

useDismissable(root, isOpen, focusTrigger)

async function moveTo(date: string) {
  activeDate.value = clamp(date)
  await nextTick()
  grid.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
}

function toggle() {
  isOpen.value = !isOpen.value
  if (isOpen.value) moveTo(model.value || today.value)
}

function select(date: string) {
  model.value = date
  isOpen.value = false
  focusTrigger()
}

function handleKeydown(event: KeyboardEvent) {
  const date = activeDate.value
  const targets: Record<string, string> = {
    ArrowLeft: addDays(date, -1),
    ArrowRight: addDays(date, 1),
    ArrowUp: addDays(date, -7),
    ArrowDown: addDays(date, 7),
    Home: days.value[0]!,
    End: days.value.at(-1)!,
    PageUp: addMonths(date, -1),
    PageDown: addMonths(date, 1),
  }
  const target = targets[event.key]
  if (!target) return
  event.preventDefault()
  moveTo(target)
}
</script>

<template>
  <div ref="root" class="relative min-w-0">
    <FormField v-slot="{ control }" :label="label" :error="error" :required="required">
      <button
        v-bind="control"
        type="button"
        data-trigger
        class="field-control flex items-center justify-between gap-2 text-left"
        :class="pill && 'rounded-full px-4'"
        :aria-label="`${label}: ${model ? formatDate(model) : 'not selected'}`"
        aria-haspopup="dialog"
        :aria-expanded="isOpen"
        @click="toggle"
      >
        <span class="truncate">{{ model ? formatDate(model) : 'Select date' }}</span>
        <AppIcon name="calendar" class="text-link" />
      </button>
    </FormField>

    <div
      v-if="isOpen"
      role="dialog"
      :aria-label="`Choose ${label.toLowerCase()}`"
      class="mt-2 w-71 max-w-full min-w-65 rounded-[18px] border border-line bg-surface p-3 shadow-popover"
      :class="!inline && 'absolute top-full left-0 z-5'"
    >
      <div class="mb-2 flex items-center justify-between">
        <IconButton
          icon="chevronLeft"
          label="Previous month"
          :disabled="!hasPreviousMonth"
          @click="activeDate = clamp(addMonths(activeDate, -1))"
        />
        <b class="text-xs" aria-live="polite">{{ formatMonth(activeDate) }}</b>
        <IconButton
          icon="chevronRight"
          label="Next month"
          :disabled="!hasNextMonth"
          @click="activeDate = clamp(addMonths(activeDate, 1))"
        />
      </div>

      <div class="grid grid-cols-7 gap-0.5 text-center text-[11px] text-muted" aria-hidden="true">
        <span v-for="day in weekdays" :key="day" class="py-1">{{ day }}</span>
      </div>
      <div ref="grid" class="grid grid-cols-7 gap-0.5" @keydown="handleKeydown">
        <button
          v-for="(date, index) in days"
          :key="date"
          type="button"
          class="min-h-[34px] rounded-full font-medium enabled:hover:bg-canvas disabled:cursor-default disabled:opacity-30 aria-pressed:bg-primary! aria-pressed:font-semibold aria-pressed:text-white"
          :class="date === today && 'inset-ring-[1.5px] inset-ring-primary'"
          :style="index === 0 ? { gridColumnStart: weekdayIndex(date, settings.weekStart) + 1 } : undefined"
          :tabindex="date === activeDate ? 0 : -1"
          :aria-label="formatDate(date)"
          :aria-pressed="date === model"
          :aria-current="date === today ? 'date' : undefined"
          :disabled="!isAllowed(date)"
          @click="select(date)"
        >
          {{ Number(date.slice(8)) }}
        </button>
      </div>

      <div class="mt-2 flex justify-between border-t border-line pt-2 font-semibold text-link">
        <button
          v-if="!required"
          type="button"
          class="min-h-9 rounded-full px-3.5 hover:bg-canvas"
          @click="select('')"
        >
          Clear
        </button>
        <button
          type="button"
          class="ml-auto min-h-9 rounded-full px-3.5 enabled:hover:bg-canvas disabled:opacity-30"
          :disabled="!isAllowed(today)"
          @click="select(today)"
        >
          Today
        </button>
      </div>
    </div>
  </div>
</template>

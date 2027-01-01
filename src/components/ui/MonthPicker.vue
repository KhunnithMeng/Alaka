<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { useDismissable } from '@/composables/useDismissable'
import { formatShortMonth, shiftMonth } from '@/utils/date'
import AppIcon from './AppIcon.vue'
import IconButton from './IconButton.vue'

const props = defineProps<{
  label: string
  /** Earliest and latest months that can be picked, YYYY-MM */
  min: string
  max: string
}>()

/** YYYY-MM */
const model = defineModel<string>({ required: true })

const root = useTemplateRef('root')
const trigger = useTemplateRef('trigger')
const grid = useTemplateRef('grid')
const isOpen = ref(false)
/** The month that Tab and the arrow keys act on. Its year is the one shown. */
const activeMonth = ref(model.value)

const year = computed(() => activeMonth.value.slice(0, 4))
const months = computed(() =>
  Array.from({ length: 12 }, (_, index) => shiftMonth(`${year.value}-01`, index)),
)
const isAllowed = (month: string) => month >= props.min && month <= props.max
const clamp = (month: string) =>
  month < props.min ? props.min : month > props.max ? props.max : month

const formatLabel = (month: string) => `${formatShortMonth(month)} ${month.slice(0, 4)}`

useDismissable(root, isOpen, () => trigger.value?.focus())

async function moveTo(month: string) {
  activeMonth.value = clamp(month)
  await nextTick()
  grid.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
}

function toggle() {
  isOpen.value = !isOpen.value
  if (isOpen.value) moveTo(model.value)
}

function select(month: string) {
  model.value = month
  isOpen.value = false
  trigger.value?.focus()
}

const STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -3,
  ArrowDown: 3,
  PageUp: -12,
  PageDown: 12,
}

function handleKeydown(event: KeyboardEvent) {
  const step = STEPS[event.key]
  if (step === undefined) return
  event.preventDefault()
  moveTo(shiftMonth(activeMonth.value, step))
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      ref="trigger"
      type="button"
      class="flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 font-semibold"
      :aria-label="`${label}: ${formatLabel(model)}`"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="toggle"
    >
      <AppIcon name="calendar" class="text-link" />
      {{ formatLabel(model) }}
      <AppIcon name="chevronDown" class="size-3.5!" />
    </button>

    <div
      v-if="isOpen"
      role="dialog"
      :aria-label="`Choose ${label.toLowerCase()}`"
      class="absolute top-full left-0 z-5 mt-2 w-65 rounded-[18px] border border-line bg-surface p-3 shadow-popover"
    >
      <div class="mb-2 flex items-center justify-between">
        <IconButton
          icon="chevronLeft"
          label="Previous year"
          :disabled="year <= min.slice(0, 4)"
          @click="activeMonth = clamp(shiftMonth(activeMonth, -12))"
        />
        <b aria-live="polite">{{ year }}</b>
        <IconButton
          icon="chevronRight"
          label="Next year"
          :disabled="year >= max.slice(0, 4)"
          @click="activeMonth = clamp(shiftMonth(activeMonth, 12))"
        />
      </div>
      <div ref="grid" class="grid grid-cols-3 gap-1.5" @keydown="handleKeydown">
        <button
          v-for="month in months"
          :key="month"
          type="button"
          class="min-h-9 rounded-full font-medium enabled:hover:bg-canvas disabled:cursor-default disabled:opacity-30 aria-pressed:bg-primary! aria-pressed:font-semibold aria-pressed:text-white"
          :tabindex="month === activeMonth ? 0 : -1"
          :aria-label="formatLabel(month)"
          :aria-pressed="month === model"
          :disabled="!isAllowed(month)"
          @click="select(month)"
        >
          {{ formatShortMonth(month) }}
        </button>
      </div>
    </div>
  </div>
</template>

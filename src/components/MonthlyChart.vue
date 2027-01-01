<script setup lang="ts">
import { computed } from 'vue'
import { axisTicks, formatAxis } from '@/utils/chart'
import { formatMonth, formatShortMonth } from '@/utils/date'
import { formatMoney } from '@/utils/money'

const { months, showNet = false } = defineProps<{
  /** Oldest first. `month` is YYYY-MM. */
  months: readonly { month: string; incomeCents: number; expenseCents: number }[]
  /** Add a line for income minus expenses */
  showNet?: boolean
}>()

const hasRecords = computed(() =>
  months.some((item) => item.incomeCents > 0 || item.expenseCents > 0),
)

const series = computed(() => [
  { key: 'incomeCents' as const, label: 'Income', color: 'bg-chart-income' },
  { key: 'expenseCents' as const, label: 'Expenses', color: 'bg-chart-expense' },
  ...(showNet ? [{ key: 'netCents' as const, label: 'Net savings', color: 'bg-net' }] : []),
])
const bars = computed(() => series.value.filter((item) => item.key !== 'netCents'))

const points = computed(() =>
  months.map((item, index) => ({
    ...item,
    netCents: item.incomeCents - item.expenseCents,
    /** Center of the month, as a percentage of the width */
    x: ((index + 0.5) / months.length) * 100,
    name: formatMonth(`${item.month}-01`),
    // The outer tooltips stay inside the chart
    tooltip:
      months.length > 1 && index === 0
        ? 'left-0'
        : months.length > 1 && index === months.length - 1
          ? 'right-0'
          : 'left-1/2 -translate-x-1/2',
  })),
)

const axis = computed(() => {
  const highest = Math.max(...months.flatMap((item) => [item.incomeCents, item.expenseCents]))
  const lowest = showNet ? Math.min(0, ...points.value.map((item) => item.netCents)) : 0
  const ticks = axisTicks(highest, lowest)
  return { ticks: [...ticks].reverse(), min: ticks[0]!, max: ticks.at(-1)! }
})

/** Distance from the bottom, as a percentage of the height */
const heightOf = (cents: number) =>
  ((cents - axis.value.min) / (axis.value.max - axis.value.min)) * 100

const netLine = computed(() =>
  points.value.map((item) => `${item.x},${100 - heightOf(item.netCents)}`).join(' '),
)
const netArea = computed(() => {
  const zero = 100 - heightOf(0)
  return `${points.value[0]?.x},${zero} ${netLine.value} ${points.value.at(-1)?.x},${zero}`
})
</script>

<template>
  <p v-if="!hasRecords" class="m-auto p-6 text-muted">No records in these months.</p>
  <div v-else class="relative flex flex-1 flex-col gap-4">
    <!-- Screen readers get this table instead of the chart -->
    <div class="sr-only">
      <table>
        <caption>
          Income and expenses by month
        </caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th v-for="item in series" :key="item.key" scope="col">{{ item.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="point in points" :key="point.month">
            <th scope="row">{{ point.name }}</th>
            <td v-for="item in series" :key="item.key">{{ formatMoney(point[item.key]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex min-h-58 flex-1 gap-2.5 pt-2 pb-6 text-xs text-muted" aria-hidden="true">
      <div class="flex flex-col justify-between text-right">
        <span v-for="tick in axis.ticks" :key="tick" class="h-0 leading-0">
          {{ formatAxis(tick) }}
        </span>
      </div>
      <div class="relative flex flex-1">
        <div class="absolute inset-0 flex flex-col justify-between">
          <span
            v-for="tick in axis.ticks"
            :key="tick"
            class="h-px"
            :class="tick === 0 && axis.min < 0 ? 'bg-muted' : 'bg-line'"
          />
        </div>
        <div
          v-for="point in points"
          :key="point.month"
          data-month
          class="group relative flex flex-1 justify-center rounded-t-md hover:bg-ink/5"
        >
          <!-- Bars stand on the zero line, which is above the bottom when there are losses -->
          <div
            class="absolute inset-x-0 top-0 flex items-end justify-center gap-[3px]"
            :style="{ bottom: `${heightOf(0)}%` }"
          >
            <span
              v-for="bar in bars"
              :key="bar.key"
              class="w-[min(14px,38%)] rounded-t-[5px]"
              :class="[bar.color, point[bar.key] > 0 && 'min-h-0.5']"
              :style="{ height: `${(point[bar.key] / axis.max) * 100}%` }"
            />
          </div>
          <span
            class="absolute top-full mt-1.5"
            :class="points.length > 6 && '@max-[420px]:text-[10px]'"
          >
            {{ formatShortMonth(point.month) }}
          </span>
          <div
            class="pointer-events-none absolute bottom-full z-5 mb-1 hidden rounded-lg border border-line bg-surface px-3 py-2 whitespace-nowrap text-ink shadow-popover group-hover:block"
            :class="point.tooltip"
          >
            <b>{{ point.name }}</b>
            <p v-for="item in series" :key="item.key" class="mt-0.5 flex items-center gap-1.5">
              <span class="size-2 rounded-full" :class="item.color" />
              {{ item.label }}
              <b class="ml-auto pl-3 tabular-nums">{{ formatMoney(point[item.key]) }}</b>
            </p>
          </div>
        </div>

        <div v-if="showNet" class="pointer-events-none absolute inset-0">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute size-full">
            <polygon :points="netArea" class="fill-net/12" />
            <polyline
              :points="netLine"
              class="fill-none stroke-net"
              stroke-width="2.5"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <span
            v-for="point in points"
            :key="point.month"
            class="absolute size-3 -translate-x-1/2 translate-y-1/2 rounded-full border-3 border-net bg-surface"
            :style="{ left: `${point.x}%`, bottom: `${heightOf(point.netCents)}%` }"
          />
        </div>
      </div>
    </div>
    <div class="flex flex-wrap gap-x-5 gap-y-1 text-xs" aria-hidden="true">
      <span v-for="item in series" :key="item.key" class="flex items-center gap-1.5">
        <span class="size-2.5 rounded-full" :class="item.color" />
        {{ item.label }}
      </span>
    </div>
  </div>
</template>

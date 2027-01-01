import { computed, ref, type Ref } from 'vue'

export function usePagination<T>(items: Readonly<Ref<readonly T[]>>, pageSize: number) {
  const requestedPage = ref(1)
  const pageCount = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)))

  // Clamped, so deleting the last row of the last page shows the page before it.
  const page = computed({
    get: () => Math.min(requestedPage.value, pageCount.value),
    set: (value) => (requestedPage.value = value),
  })
  const start = computed(() => (page.value - 1) * pageSize)
  const pageRows = computed(() => items.value.slice(start.value, start.value + pageSize))
  const range = computed(() => ({
    from: items.value.length === 0 ? 0 : start.value + 1,
    to: start.value + pageRows.value.length,
  }))

  return { page, pageCount, pageRows, range }
}

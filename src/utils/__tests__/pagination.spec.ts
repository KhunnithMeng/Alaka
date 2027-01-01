import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { usePagination } from '@/composables/usePagination'
import { pageItems } from '../pagination'

describe('pageItems', () => {
  it('shows every page when there are few, and gaps when there are many', () => {
    expect(pageItems(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(pageItems(1, 20)).toEqual([1, 2, null, 20])
    expect(pageItems(10, 20)).toEqual([1, null, 9, 10, 11, null, 20])
  })
})

describe('usePagination', () => {
  it('moves back when the last page becomes empty', () => {
    const items = ref([1, 2, 3])
    const { page, pageRows, range } = usePagination(items, 2)
    page.value = 2
    expect(pageRows.value).toEqual([3])
    items.value = [1, 2]
    expect(page.value).toBe(1)
    expect(range.value).toEqual({ from: 1, to: 2 })
  })
})

import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/** Closes a popover on Escape or on an interaction outside its root element. */
export function useDismissable(
  root: Readonly<Ref<HTMLElement | null>>,
  isOpen: Ref<boolean>,
  onEscape?: () => void,
) {
  function handleOutside(event: Event) {
    if (isOpen.value && !root.value?.contains(event.target as Node)) isOpen.value = false
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!isOpen.value || event.key !== 'Escape') return
    event.preventDefault() // Keeps a surrounding dialog open
    isOpen.value = false
    onEscape?.()
  }

  onMounted(() => {
    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('focusin', handleOutside)
    document.addEventListener('keydown', handleKeydown)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', handleOutside)
    document.removeEventListener('focusin', handleOutside)
    document.removeEventListener('keydown', handleKeydown)
  })
}

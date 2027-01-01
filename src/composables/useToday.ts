import { readonly, ref } from 'vue'
import { toDateString } from '@/utils/date'

const today = ref(toDateString(new Date()))

// A tab left open overnight picks up the new date when the user returns to it.
document.addEventListener('visibilitychange', () => (today.value = toDateString(new Date())))

/** Today's date (YYYY-MM-DD) in the user's time zone. */
export const useToday = () => readonly(today)

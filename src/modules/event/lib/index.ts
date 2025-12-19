import { inject, provide, ref } from 'vue'
import { v4 as uuid } from 'uuid'

import type { CalendarEvent } from '../../calendar'

const CALENDAR_EVENTS_KEY = Symbol('calendar-events')

export function createCalendarEvents() {
  const isOpen = ref(false)
  const activeEvent = ref<CalendarEvent | null>(null)
  const anchorRect = ref<DOMRect | null>(null)

  function formatForInput(date: Date | string): string {
    const d = new Date(date)
    const pad = (n: number) => n.toString().padStart(2, '0')
    // eslint-disable-next-line max-len
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  function openCreate(
    rect: DOMRect,
    event: Partial<CalendarEvent>,
  ) {
    anchorRect.value = rect

    const date = event.start ? new Date(event.start) : new Date()

    const startDate = new Date(date)
    startDate.setHours(12, 0, 0, 0)

    const endDate = new Date(date)
    endDate.setHours(13, 0, 0, 0)

    activeEvent.value = {
      id: event?.id ?? uuid(),
      title: event?.title ?? '',
      start: formatForInput(startDate),
      end: formatForInput(endDate),
      color: event?.color ?? '#3b82f6',
    }

    isOpen.value = true
  }

  function openEdit(rect: DOMRect, event: CalendarEvent) {
    anchorRect.value = rect
    activeEvent.value = { ...event }
    isOpen.value = true
  }

  function closePopover() {
    isOpen.value = false
    activeEvent.value = null
    anchorRect.value = null
  }

  return {
    isOpen,
    activeEvent,
    anchorRect,
    openCreate,
    openEdit,
    closePopover,
  }
}

export function provideCalendarEvents() {
  const state = createCalendarEvents()
  provide(CALENDAR_EVENTS_KEY, state)
  return state
}

export function useCalendarEvents() {
  const state = inject<ReturnType<typeof createCalendarEvents>>(
    CALENDAR_EVENTS_KEY,
  )

  if (!state)
    throw new Error('useCalendarEvents must be used within provider')

  return state
}

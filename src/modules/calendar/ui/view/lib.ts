import { ref, type Ref } from 'vue'
import type FullCalendar from '@fullcalendar/vue3'
import type {
  DateClickArg,
  EventResizeDoneArg,
} from '@fullcalendar/interaction'
import type { EventClickArg, EventDropArg } from '@fullcalendar/core'

import { provideCalendarEvents } from '@/modules/event'
import { useEventsStore } from '../../store'

export function useRange(
  calendarRef: Ref<InstanceType<typeof FullCalendar> | null>,
) {
  const currentRange = ref('')

  function formatDate(
    date: Date,
    options: Intl.DateTimeFormatOptions,
  ) {
    return date.toLocaleDateString('en-US', options)
  }

  function updateCurrentRange() {
    if (!calendarRef.value)
      return

    const api = calendarRef.value.getApi()
    const view = api.view

    if (view.type === 'dayGridMonth') {
      currentRange.value = formatDate(view.currentStart, {
        month: 'long',
        year: 'numeric',
      })
      return
    }

    if (view.type === 'timeGridWeek' || view.type === 'dayGridMonth') {
      const start = view.activeStart
      const end = new Date(view.activeEnd)
      end.setDate(end.getDate() - 1) // activeEnd — exclusive

      const sameMonth = start.getMonth() === end.getMonth()

      const startStr = formatDate(start, {
        day: 'numeric',
        month: 'short',
      })

      const endStr = formatDate(end, {
        day: 'numeric',
        month: sameMonth ? undefined : 'short',
      })

      currentRange.value = `${startStr} – ${endStr}`

      return
    }

    if (view.type === 'timeGridDay') {
      currentRange.value = formatDate(view.activeStart, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    }
  }

  return { currentRange, updateCurrentRange }
}

export function useEventsCalendar() {
  const store = useEventsStore()
  const calendarEvents = provideCalendarEvents()

  function toDateTimeLocal(date: Date | string): string {
    const d = new Date(date)

    const pad = (n: number) => n.toString().padStart(2, '0')

    // eslint-disable-next-line max-len
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  function dateClick(info: DateClickArg) {
    calendarEvents.openCreate(
      {
        left: info.jsEvent.clientX,
        top: info.jsEvent.clientY,
        bottom: info.jsEvent.clientY,
      } as DOMRect,
      {
        start: info.dateStr,
        end: info.dateStr,
      },
    )
  }

  function eventClick(info: EventClickArg) {
    const rect = info.el.getBoundingClientRect()

    calendarEvents.openEdit(rect, {
      id: info.event.id,
      title: info.event.title,
      start: toDateTimeLocal(info.event.start!),
      end: toDateTimeLocal(info.event.end!),
      color: info.event.backgroundColor,
    })
  }

  function eventDrop(info: EventDropArg) {
    store.editEvent({
      id: info.event.id,
      title: info.event.title,
      start: toDateTimeLocal(info.event.start!),
      end: toDateTimeLocal(info.event.end!),
      color: info.event.backgroundColor,
    })
  }

  function eventResize(info: EventResizeDoneArg) {
    store.editEvent({
      id: info.event.id,
      title: info.event.title,
      start: toDateTimeLocal(info.event.start!),
      end: toDateTimeLocal(info.event.end!),
      color: info.event.backgroundColor,
    })
  }

  return {
    dateClick,
    eventClick,
    eventDrop,
    eventResize,
  }
}

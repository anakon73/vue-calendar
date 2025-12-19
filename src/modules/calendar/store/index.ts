import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'

import type { CalendarEvent } from '../types'

export const useEventsStore = defineStore('events', () => {
  const events = useLocalStorage<CalendarEvent[]>('events', [])

  function addEvent(event: CalendarEvent) {
    events.value.push(event)
  }

  function removeEvent(eventId: string) {
    events.value = events.value.filter(event => event.id !== eventId)
  }

  function getEventById(eventId: string): CalendarEvent | undefined {
    return events.value.find(event => event.id === eventId)
  }

  function editEvent(updatedEvent: CalendarEvent) {
    const index = events.value.findIndex(event => event.id === updatedEvent.id)
    if (index !== -1) {
      events.value[index] = updatedEvent
    }
  }

  return {
    events,
    addEvent,
    removeEvent,
    getEventById,
    editEvent,
  }
})

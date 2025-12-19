<script setup lang="ts">
import { ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { CalendarOptions } from '@fullcalendar/core'

import { EventPopover } from '@/modules/event'

import { useEventsStore } from '../../store'
import { CalendarViewChanger } from '../view-changer'
import { CalendarRange } from '../range'

import { useEventsCalendar, useRange } from './lib'

const store = useEventsStore()

const calendarRef = ref<InstanceType<typeof FullCalendar> | null>(null)

const { currentRange, updateCurrentRange } = useRange(calendarRef)
const { dateClick, eventClick, eventDrop, eventResize } = useEventsCalendar()

const currentView = useLocalStorage<
  'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'
>(
  'calendar-current-view',
  'dayGridMonth',
)

function changeView(view: typeof currentView.value) {
  currentView.value = view
  calendarRef.value?.getApi().changeView(view)
}

function prev() {
  calendarRef.value?.getApi().prev()
}

function next() {
  calendarRef.value?.getApi().next()
}

function goToday() {
  calendarRef.value?.getApi().today()
}

function syncCalendar() {
  const api = calendarRef.value?.getApi()
  if (!api)
    return

  api.removeAllEvents()
  api.addEventSource(store.events)
}

const options: CalendarOptions = {
  initialView: currentView.value,
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  headerToolbar: false,
  selectable: false,
  editable: true,
  eventOverlap: true,
  height: 'auto',
  fixedWeekCount: false,
  eventColor: 'white',
  dateClick,
  eventClick,
  eventDrop,
  eventResize,
  datesSet() {
    syncCalendar()
    updateCurrentRange()
  },
}
</script>

<template>
  <div class="mx-auto h-125 max-w-7xl p-4">
    <div class="mb-4 flex items-center justify-between">
      <CalendarRange
        @go-today="goToday"
        @next="next"
        @prev="prev"
      />
      <div class="mb-2 text-lg font-bold">
        {{ currentRange }}
      </div>
      <CalendarViewChanger :current-view @change-view="changeView" />
    </div>
    <div class="relative">
      <FullCalendar ref="calendarRef" :options="options" />
      <EventPopover
        @create="syncCalendar"
        @edit="syncCalendar"
        @delete="syncCalendar"
      />
    </div>
  </div>
</template>

export interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  color: string
}

export type Views = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'

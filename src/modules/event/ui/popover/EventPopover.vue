<script setup lang="ts">
import { v4 as uuid } from 'uuid'
import { onKeyStroke } from '@vueuse/core'
import { computed, type CSSProperties, ref } from 'vue'
import { XCircle } from 'lucide-vue-next'

import { useEventsStore } from '@/modules/calendar'
import { useCalendarEvents } from '../../lib'

const emits = defineEmits<{
  create: []
  edit: []
  delete: []
}>()

const { anchorRect, activeEvent, closePopover, isOpen } = useCalendarEvents()
const store = useEventsStore()

const error = ref<string>('')

const side = ref<'top' | 'bottom'>('bottom')

const isEdit = computed(() => {
  if (!activeEvent.value)
    return false
  return store.events.some(e => e.id === activeEvent.value!.id)
})

const canSave = computed(() => {
  if (!activeEvent.value)
    return false

  const { title, start, end } = activeEvent.value
  return (
    title.trim().length > 0
    && title.length <= 30
    && start
    && end
    && new Date(start) < new Date(end)
  )
})

const style = computed(() => {
  if (!anchorRect.value)
    return {}

  const popoverWidth = 260
  const popoverHeight = 260
  const margin = 8
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight

  const left = anchorRect.value.left + window.scrollX
  let top = anchorRect.value.top + window.scrollY + margin

  if (top + popoverHeight > window.scrollY + viewportHeight) {
    top = anchorRect.value.top + window.scrollY - popoverHeight - margin
  }

  let transformX = '-50%'
  if (left - popoverWidth / 2 < 0) {
    transformX = '0'
  }
  else if (left + popoverWidth / 2 > viewportWidth) {
    transformX = `-${popoverWidth}px`
  }

  return {
    position: 'absolute',
    left: `${left}px`,
    top: `${top}px`,
    transform: `translateX(${transformX})`,
  } satisfies CSSProperties
})

function validate(): boolean {
  error.value = ''

  if (!activeEvent.value)
    return false

  const { title, start, end } = activeEvent.value

  if (!title.trim()) {
    error.value = 'Event name is required'
    return false
  }

  if (title.length > 30) {
    error.value = 'Event name must be 30 characters or less'
    return false
  }

  if (!start || !end) {
    error.value = 'Start and end times are required'
    return false
  }

  if (new Date(start) >= new Date(end)) {
    error.value = 'End time must be after start time'
    return false
  }

  return true
}

function save() {
  if (!validate())
    return

  if (isEdit.value) {
    store.editEvent(activeEvent.value!)
    emits('edit')
  }
  else {
    store.addEvent({
      ...activeEvent.value!,
      id: uuid(),
    })
    emits('create')
  }

  closePopover()
}

function remove() {
  if (!activeEvent.value?.id)
    return
  store.removeEvent(activeEvent.value.id)
  emits('delete')
  closePopover()
}

function handleClose() {
  error.value = ''
  closePopover()
}

onKeyStroke('Escape', handleClose)
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-99"
      @click="handleClose"
    />

    <div
      v-if="isOpen"
      class="absolute z-1000"
      :style="style"
      @click.stop
    >
      <div
        class="
          relative z-10 w-65 space-y-3 rounded-lg border border-gray-200
          bg-white p-3 shadow-xl
        "
      >
        <div class="m-0 text-right">
          <button
            class="cursor-pointer"
            @click="handleClose"
          >
            <XCircle class="size-4" />
          </button>
        </div>
        <div>
          <input
            v-model="activeEvent!.title"
            maxlength="30"
            placeholder="Event name"
            class="
              w-full rounded-md border border-gray-300 px-3 py-2 text-sm
              focus:border-transparent focus:ring-2 focus:ring-blue-500
              focus:outline-none
            "
          >
          <div class="mt-1 text-right text-xs text-gray-500">
            {{ activeEvent!.title.length }}/30
          </div>
        </div>

        <div class="space-y-2">
          <input
            v-model="activeEvent!.start"
            type="datetime-local"
            class="
              w-full rounded-md border border-gray-300 px-3 py-2 text-sm
              focus:border-transparent focus:ring-2 focus:ring-blue-500
              focus:outline-none
            "
          >
          <input
            v-model="activeEvent!.end"
            type="datetime-local"
            class="
              w-full rounded-md border border-gray-300 px-3 py-2 text-sm
              focus:border-transparent focus:ring-2 focus:ring-blue-500
              focus:outline-none
            "
          >
        </div>

        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-700">Color:</label>
          <input
            v-model="activeEvent!.color"
            type="color"
            class="h-8 w-12 cursor-pointer rounded border border-gray-300"
          >
        </div>

        <div
          v-if="error"
          class="
            rounded border border-red-200 bg-red-50 px-2 py-1.5 text-xs
            text-red-600
          "
        >
          {{ error }}
        </div>

        <div
          class="
            flex items-center justify-between border-t border-gray-200 pt-2
          "
        >
          <button
            v-if="isEdit"
            class="
              rounded-md px-3 py-1.5 text-sm text-red-600 transition-colors
              hover:bg-red-50
            "
            @click="remove"
          >
            DISCARD
          </button>
          <button
            v-else
            class="
              rounded-md px-3 py-1.5 text-sm text-red-600 transition-colors
              hover:bg-red-50
            "
            @click="handleClose"
          >
            Cancel
          </button>

          <button
            :disabled="!canSave"
            class="
              rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white
              transition-colors
              hover:bg-blue-700
              disabled:cursor-not-allowed disabled:bg-gray-300
            "
            @click="save"
          >
            {{ isEdit ? 'EDIT' : 'Save' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

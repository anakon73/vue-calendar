<script setup lang="ts">
import type { Views } from '../../types'

defineProps<{ currentView: Views }>()

defineEmits<{ changeView: [e: Views] }>()

const views: { key: Views, label: string }[] = [
  { key: 'dayGridMonth', label: 'Month' },
  { key: 'timeGridWeek', label: 'Week' },
  { key: 'timeGridDay', label: 'Day' },
]
</script>

<template>
  <div class="flex rounded border text-sm shadow">
    <button
      v-for="(view, id) in views"
      :key="view.key"
      class="
        cursor-pointer px-2 py-2
        hover:text-blue-600
      "
      :class="(id !== 0 && id !== views.length - 1) ? 'border-x' : ''"
      @click="$emit('changeView', view.key)"
    >
      {{ view.label }}
    </button>
  </div>
</template>

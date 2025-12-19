<script setup lang="ts">
const emits = defineEmits<{
  prev: []
  next: []
  goToday: []
}>()

const ranges = [
  { label: 'Today', function: () => emits('goToday') },
  { label: 'Prev', function: () => emits('prev') },
  { label: 'Next', function: () => emits('next') },
]
</script>

<template>
  <div class="flex rounded border text-sm shadow">
    <button
      v-for="(range, id) in ranges"
      :key="range.label"
      class="
        cursor-pointer px-2 py-2
        hover:text-blue-600
      "
      :class="(id !== 0 && id !== ranges.length - 1) ? 'border-x' : ''"
      @click="range.function"
    >
      {{ range.label }}
    </button>
  </div>
</template>

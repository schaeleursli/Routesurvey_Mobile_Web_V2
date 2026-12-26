<template>
  <svg class="overlay-renderer" viewBox="0 0 100 100" preserveAspectRatio="none">
    <template v-for="(overlay, index) in overlays" :key="index">
      <!-- Arrow overlay -->
      <template v-if="overlay.type === 'arrow'">
        <defs>
          <marker
            :id="`arrowhead-${index}`"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" :fill="overlay.color || paint.red500" />
          </marker>
        </defs>
        <line
          :x1="overlay.x1"
          :y1="overlay.y1"
          :x2="overlay.x2"
          :y2="overlay.y2"
          :stroke="overlay.color || paint.red500"
          :stroke-width="overlay.strokeWidth || 2"
          :marker-end="`url(#arrowhead-${index})`"
        />
      </template>

      <!-- Line overlay -->
      <template v-else-if="overlay.type === 'line'">
        <line
          :x1="overlay.x1"
          :y1="overlay.y1"
          :x2="overlay.x2"
          :y2="overlay.y2"
          :stroke="overlay.color || paint.red500"
          :stroke-width="overlay.strokeWidth || 2"
        />
      </template>

      <!-- Rectangle overlay -->
      <template v-else-if="overlay.type === 'rect'">
        <rect
          :x="overlay.x"
          :y="overlay.y"
          :width="overlay.width"
          :height="overlay.height"
          :stroke="overlay.color || paint.red500"
          :stroke-width="overlay.strokeWidth || 2"
          fill="none"
        />
      </template>

      <!-- Circle overlay -->
      <template v-else-if="overlay.type === 'circle'">
        <circle
          :cx="overlay.cx"
          :cy="overlay.cy"
          :r="overlay.r"
          :stroke="overlay.color || paint.red500"
          :stroke-width="overlay.strokeWidth || 2"
          fill="none"
        />
      </template>

      <!-- Text overlay -->
      <template v-else-if="overlay.type === 'text'">
        <text
          :x="overlay.x"
          :y="overlay.y"
          :fill="overlay.color || paint.red500"
          :font-size="overlay.fontSize || 4"
          font-family="sans-serif"
        >
          {{ overlay.text }}
        </text>
      </template>

      <!-- Freehand path overlay -->
      <template v-else-if="overlay.type === 'path'">
        <path
          :d="overlay.d"
          :stroke="overlay.color || paint.red500"
          :stroke-width="overlay.strokeWidth || 2"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </template>
    </template>
  </svg>
</template>

<script setup lang="ts">
import { paint } from '@/design-system/paint';
// Overlay types (matching mobile app overlay format)
import type { Overlay } from '@/lib/surveyCore';

defineProps<{
  overlays: Overlay[];
}>();
</script>

<style scoped>
.overlay-renderer {
  width: 100%;
  height: 100%;
}
</style>

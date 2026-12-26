<template>
  <span class="category-pill" :class="`category-pill--${category}`">
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    category?: string | null;
  }>(),
  {
    category: null,
  }
);

const label = computed(() => {
  switch (props.category) {
    case 'obstruction':
      return 'Obstruction';
    case 'observation':
      return 'Observation';
    case 'info':
      return 'Info';
    default:
      return props.category || 'Unknown';
  }
});
</script>

<style scoped>
.category-pill {
  display: inline-flex;
  align-items: center;
  padding: var(--spacing-2px) var(--spacing-xs);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-0-75rem);
  font-weight: var(--font-weight-medium);
  text-transform: capitalize;
}

.category-pill--obstruction {
  background: var(--palette-red-494-a10);
  color: var(--palette-red-494);
}

.category-pill--observation {
  background: var(--palette-blue-402-a10);
  color: var(--palette-blue-402);
}

.category-pill--info {
  background: var(--palette-slate-539-a10);
  color: var(--palette-slate-539);
}

/* Default fallback */
.category-pill:not(.category-pill--obstruction, .category-pill--observation, .category-pill--info) {
  background: var(--bg-surface-2);
  color: var(--text-secondary);
}
</style>

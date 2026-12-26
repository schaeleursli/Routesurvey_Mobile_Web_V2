<template>
  <span class="status-badge" :class="`status-badge--${status}`">
    <component :is="statusIcon" :size="12" weight="bold" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';
import {
  PhPencilSimple,
  PhCamera,
  PhCheckCircle,
  PhRocket,
} from '@phosphor-icons/vue';

const props = withDefaults(
  defineProps<{
    status?: string | null;
  }>(),
  {
    status: 'draft',
  }
);

const statusConfig: Record<string, { label: string; icon: Component }> = {
  draft: { label: 'Draft', icon: PhPencilSimple },
  surveyed: { label: 'Surveyed', icon: PhCamera },
  reviewed: { label: 'Reviewed', icon: PhCheckCircle },
  ready: { label: 'Ready', icon: PhRocket },
};

const config = computed(() => {
  return statusConfig[props.status || 'draft'] || statusConfig.draft;
});

const label = computed(() => config.value.label);
const statusIcon = computed(() => config.value.icon);
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: var(--spacing-2px) var(--spacing-xs);
  border-radius: var(--radius-4px);
  font-size: var(--font-size-0-75rem);
  font-weight: var(--font-weight-medium);
}

.status-badge--draft {
  background: var(--palette-slate-539-a10);
  color: var(--palette-slate-539);
}

.status-badge--surveyed {
  background: var(--palette-blue-402-a10);
  color: var(--palette-blue-402);
}

.status-badge--reviewed {
  background: var(--palette-amber-498-a10);
  color: var(--palette-amber-498);
}

.status-badge--ready {
  background: var(--palette-emerald-547-a10);
  color: var(--palette-emerald-547);
}
</style>

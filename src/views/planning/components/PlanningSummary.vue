<template>
  <div class="planning-summary-panel">
    <div class="metrics-row">
      <div class="metric-item">
        <label>Height (H)</label>
        <span class="value">{{ formattedHeight }} <span class="unit">m</span></span>
      </div>
      <div class="metric-item">
        <label>Width (W)</label>
        <span class="value">{{ formattedWidth }} <span class="unit">m</span></span>
      </div>
      <div class="metric-item">
        <label>Length (L) <small class="text-muted">(Deck vs Cargo)</small></label>
        <span class="value">{{ formattedLength }} <span class="unit">m</span></span>
      </div>
      <div class="metric-item">
        <label>Total Weight</label>
        <span class="value">{{ formattedGVW }} <span class="unit">kg</span></span>
      </div>
      
      <div class="action-wrapper">
         <BaseButton 
          :disabled="!canCalculate" 
          @click="onCalculate"
          variant="primary"
          class="calculate-btn"
          :class="{ 'pulse-animation': localIsOutOfDate }"
        >
          <i class="bi bi-calculator me-2"></i>
          {{ localIsOutOfDate ? 'Recalculate' : 'Calculate' }}
        </BaseButton>
         <div v-if="localIsOutOfDate" class="badge-warning floating-badge">
            <i class="bi bi-exclamation-circle-fill me-1"></i> Out of date
         </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import BaseButton from '@/components/ui/BaseButton.vue';

const props = defineProps({
  metrics: {
    type: Object,
    default: () => ({ h: 0, w: 0, l: 0, gvw: 0 })
  },
  isOutOfDate: {
    type: Boolean,
    default: false
  },
  canCalculate: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['calculate']);

const localIsOutOfDate = computed(() => props.isOutOfDate);

const formattedHeight = computed(() => (props.metrics?.h || 0).toFixed(2));
const formattedWidth = computed(() => (props.metrics?.w || 0).toFixed(2));
const formattedLength = computed(() => (props.metrics?.l || 0).toFixed(2));
const formattedGVW = computed(() => (props.metrics?.gvw || 0).toLocaleString());

function onCalculate() {
  emit('calculate');
}
</script>

<style scoped>
.planning-summary-panel {
  padding: 1.5rem 2rem;
  background: var(--palette-white);
  border-top: 1px solid var(--palette-slate-90);
  box-shadow: var(--shadow-offset-0-negative-4-6-negative-1) var(--palette-black-a5);
}

.metrics-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.metric-item label {
  font-size: var(--font-size-0-75rem);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-0-05em);
  color: var(--palette-slate-539); /* Neutral-500 */
  font-weight: var(--font-weight-semibold);
}

.metric-item .value {
  font-size: var(--font-size-1-5rem);
  font-weight: var(--font-weight-bold);
  color: var(--palette-blue-890); /* Gray-900 */
  font-variant-numeric: tabular-nums;
  line-height: var(--line-height-1-2);
}

.metric-item .unit {
  font-size: var(--font-size-0-875rem);
  color: var(--palette-slate-351);
  font-weight: var(--font-weight-medium);
  margin-left: var(--spacing-2px);
}

.text-muted {
  font-size: var(--font-size-0-7em);
  color: var(--palette-slate-351);
  text-transform: none;
  font-weight: var(--font-weight-normal);
}

.action-wrapper {
  margin-left: auto;
  position: relative;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.calculate-btn {
  min-width: 140px;
  height: 48px;
  font-size: var(--font-size-1rem);
  font-weight: var(--font-weight-semibold);
}

.floating-badge {
    position: absolute;
    top: -12px;
    right: -10px;
    background: var(--palette-amber-498);
    color: var(--palette-white);
    font-size: var(--font-size-0-7rem);
    padding: var(--spacing-2px) var(--spacing-xs);
    border-radius: var(--radius-10px);
    font-weight: var(--font-weight-semibold);
    box-shadow: var(--shadow-offset-0-2-4) var(--palette-black-a10);
    white-space: nowrap;
}

.pulse-animation {
  animation: pulse-border 2s infinite;
}

@keyframes pulse-border {
  0% { box-shadow: var(--shadow-offset-0-0-0-0) var(--palette-route-blue-a70); }
  70% { box-shadow: var(--shadow-offset-0-0-0-10) var(--palette-route-blue-a0); }
  100% { box-shadow: var(--shadow-offset-0-0-0-0) var(--palette-route-blue-a0); }
}
</style>

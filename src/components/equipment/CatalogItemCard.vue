<template>
  <div 
    class="catalog-item-card" 
    :class="{ 'is-selected': selected, 'is-compact': compact, [`category-${item.category}`]: true }"
    @click="$emit('select', item)"
  >
    <div class="card-header">
      <div class="badges">
        <span class="badge badge-category" :class="`badge-${item.category}`">
          {{ categoryLabel }}
        </span>
        <span v-if="regionBadge" class="badge badge-region" :title="regionBadge">
          {{ regionFlag }}
        </span>
      </div>
      <div v-if="selected" class="selected-indicator">
        <i class="icon-check-circle"></i>
      </div>
    </div>
    
    <div class="card-body">
      <h4 class="item-name">{{ item.name }}</h4>
      
      <div v-if="!compact" class="item-meta">
        <div v-if="item.manufacturer || item.model" class="manufacturer">
          {{ item.manufacturer }} {{ item.model }}
        </div>
        
        <!-- Specs preview based on category -->
        <div class="specs-preview">
          <template v-if="item.category === 'tractor'">
            <div class="spec-item">
              <span class="spec-label">Config:</span>
              <span class="spec-value">{{ item.spec?.axleConfig || 'N/A' }}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Wheelbase:</span>
              <span class="spec-value">{{ formatLength(item.spec?.wheelbaseM) }}</span>
            </div>
          </template>
          
          <template v-else-if="item.category === 'module'">
            <div class="spec-item">
              <span class="spec-label">Type:</span>
              <span class="spec-value">{{ item.spec?.kind || 'N/A' }}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Length:</span>
              <span class="spec-value">{{ formatLength(item.spec?.lengthM) }}</span>
            </div>
            <div v-if="item.spec?.axles?.length" class="spec-item">
              <span class="spec-label">Axles:</span>
              <span class="spec-value">{{ item.spec.axles.length }}</span>
            </div>
          </template>
          
          <template v-else-if="item.category === 'spmt'">
            <div class="spec-item">
              <span class="spec-label">Lines:</span>
              <span class="spec-value">{{ item.spec?.lineCount || 'N/A' }}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Capacity:</span>
              <span class="spec-value">{{ formatWeight(item.spec?.capacity_kg) }}</span>
            </div>
          </template>
          
          <template v-else-if="item.category === 'assembly_preset'">
            <div class="spec-item">
              <span class="spec-label">Components:</span>
              <span class="spec-value">{{ item.spec?.refs?.length || 0 }}</span>
            </div>
            <div v-if="item.spec?.assist" class="spec-item spec-highlight">
              <span class="spec-value">🔄 Push-Pull</span>
            </div>
          </template>
        </div>
      </div>
    </div>
    
    <div v-if="!compact" class="card-footer">
      <button class="btn-select" @click.stop="$emit('select', item)">
        {{ selected ? 'Selected' : 'Select' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  selected: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: false
  }
});

defineEmits(['select']);

const categoryLabel = computed(() => {
  const labels = {
    'tractor': 'Tractor',
    'module': 'Module',
    'spmt': 'SPMT',
    'assembly_preset': 'Preset'
  };
  return labels[props.item.category] || props.item.category;
});

const regionBadge = computed(() => {
  return props.item.tags?.region || null;
});

const regionFlag = computed(() => {
  const flags = {
    'US': '🇺🇸',
    'EU': '🇪🇺',
    'Global': '🌍'
  };
  return flags[regionBadge.value] || '';
});

const formatLength = (meters) => {
  if (!meters) return 'N/A';
  return `${meters.toFixed(1)}m`;
};

const formatWeight = (kg) => {
  if (!kg) return 'N/A';
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(1)}t`;
  }
  return `${kg}kg`;
};
</script>

<style scoped>
.catalog-item-card {
  background: var(--surface-secondary, var(--palette-white));
  border: 2px solid var(--border-color, var(--palette-slate-90));
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  cursor: pointer;
  transition: var(--motion-all-200ms);
  position: relative;
}

.catalog-item-card:hover {
  border-color: var(--primary-color, var(--palette-blue-402));
  box-shadow: var(--shadow-offset-0-4-12) var(--palette-blue-402-a10);
  transform: translateY(-2px);
}

.catalog-item-card.is-selected {
  border-color: var(--primary-color, var(--palette-blue-402));
  background: var(--primary-bg-subtle, var(--palette-blue-31));
}

.catalog-item-card.is-compact {
  padding: var(--spacing-sm);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-sm);
}

.badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.badge {
  display: inline-block;
  padding: var(--spacing-2xs) var(--spacing-xs);
  border-radius: var(--radius-4px);
  font-size: var(--font-size-11px);
  font-weight: var(--font-weight-semibold);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-0-02em);
}

.badge-category {
  background: var(--badge-bg, var(--palette-slate-41));
  color: var(--badge-color, var(--palette-slate-733));
}

.badge-tractor {
  background: var(--palette-sky-59);
  color: var(--palette-sky-539);
}

.badge-module {
  background: var(--palette-magenta-71);
  color: var(--palette-purple-622);
}

.badge-spmt {
  background: var(--palette-amber-61);
  color: var(--palette-orange-549);
}

.badge-assembly_preset {
  background: var(--palette-green-65);
  color: var(--palette-green-612);
}

.badge-region {
  background: transparent;
  padding: var(--spacing-2px) var(--spacing-6px);
  font-size: var(--font-size-lg);
}

.selected-indicator {
  color: var(--primary-color, var(--palette-blue-402));
  font-size: var(--font-size-2xl);
}

.card-body {
  margin-bottom: var(--spacing-sm);
}

.item-name {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary, var(--palette-blue-890));
  margin: 0 0 var(--spacing-xs);
  line-height: var(--line-height-1-4);
}

.item-meta {
  font-size: var(--font-size-sm);
  color: var(--text-secondary, var(--palette-slate-539));
}

.manufacturer {
  margin-bottom: var(--spacing-xs);
  font-weight: var(--font-weight-medium);
}

.specs-preview {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-item {
  display: flex;
  gap: 6px;
}

.spec-label {
  color: var(--text-tertiary, var(--palette-slate-351));
  min-width: 80px;
}

.spec-value {
  color: var(--text-secondary, var(--palette-slate-539));
  font-weight: var(--font-weight-medium);
}

.spec-highlight .spec-value {
  color: var(--primary-color, var(--palette-blue-402));
  font-weight: var(--font-weight-semibold);
}

.card-footer {
  padding-top: var(--spacing-sm);
  border-top: 1px solid var(--border-color-light, var(--palette-slate-41));
}

.btn-select {
  width: 100%;
  padding: var(--spacing-xs) var(--spacing-md);
  background: var(--primary-color, var(--palette-blue-402));
  color: var(--palette-white);
  border: none;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: var(--motion-background-200ms);
}

.btn-select:hover {
  background: var(--primary-color-hover, var(--palette-blue-467));
}

.is-selected .btn-select {
  background: var(--success-color, var(--palette-teal-606));
}

.is-selected .btn-select:hover {
  background: var(--success-color-hover, var(--palette-teal-696));
}

.is-compact .card-body {
  margin-bottom: 0;
}

.is-compact .item-name {
  font-size: var(--font-size-base);
  margin-bottom: var(--spacing-2xs);
}
</style>

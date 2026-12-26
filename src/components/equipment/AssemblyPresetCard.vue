<template>
  <div 
    class="assembly-preset-card" 
    :class="{ 'is-compact': compact, 'has-assist': hasAssist }"
    @click="$emit('apply', preset)"
  >
    <div class="preset-header">
      <h4 class="preset-name">{{ preset.name }}</h4>
      <span v-if="regionBadge" class="region-badge" :title="regionBadge">
        {{ regionFlag }}
      </span>
    </div>
    
    <div v-if="!compact && preset.description" class="preset-description">
      {{ preset.description }}
    </div>
    
    <div class="preset-visual">
      <!-- Simplified diagram showing components -->
      <div class="component-chain">
        <div v-for="(ref, index) in componentRefs" :key="index" class="component-block" :class="`role-${ref.role}`">
          <div class="block-icon">
            {{ getBlockIcon(ref.role) }}
          </div>
          <div class="block-label">{{ ref.role === 'tractor' ? 'T' : 'M' }}</div>
        </div>
        
        <div v-if="hasAssist" class="assist-indicator">
          <div class="component-block role-assist">
            <div class="block-icon">🔄</div>
            <div class="block-label">P</div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="preset-meta">
      <div class="component-count">
        <span class="meta-label">Components:</span>
        <span class="meta-value">{{ componentCount }}</span>
      </div>
      
      <div v-if="useCaseTags.length > 0" class="use-case-tags">
        <span v-for="tag in useCaseTags" :key="tag" class="use-case-tag">
          {{ tag }}
        </span>
      </div>
      
      <div v-if="hasAssist" class="assist-badge">
        <span class="icon">🔄</span>
        <span>Push-Pull</span>
      </div>
    </div>
    
    <button class="btn-apply" @click.stop="$emit('apply', preset)">
     Apply Preset
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  preset: {
    type: Object,
    required: true
  },
  compact: {
    type: Boolean,
    default: false
  }
});

defineEmits(['apply']);

const componentRefs = computed(() => {
  return props.preset.spec?.refs || [];
});

const componentCount = computed(() => {
  return componentRefs.value.length;
});

const hasAssist = computed(() => {
  return Boolean(props.preset.spec?.assist);
});

const regionBadge = computed(() => {
  return props.preset.tags?.region || null;
});

const regionFlag = computed(() => {
  const flags = {
    'US': '🇺🇸',
    'EU': '🇪🇺',
    'Global': '🌍'
  };
  return flags[regionBadge.value] || '';
});

const useCaseTags = computed(() => {
  const tags = props.preset.tags?.use_case || [];
  if (Array.isArray(tags)) return tags.slice(0, 3);
  if (typeof tags === 'string') return [tags];
  return [];
});

const getBlockIcon = (role) => {
  const icons = {
    'tractor': '🚛',
    'module': '▬',
    'gooseneck': '◢',
    'bogie': '⚙',
    'deck': '▭'
  };
  return icons[role] || '▬';
};
</script>

<style scoped>
.assembly-preset-card {
  background: linear-gradient(135deg, var(--surface-secondary, var(--palette-white)) 0%, var(--surface-tertiary, var(--palette-slate-20)) 100%);
  border: 2px solid var(--border-color, var(--palette-slate-90));
  border-radius: var(--radius-lg);
  padding: var(--spacing-20px);
  cursor: pointer;
  transition: var(--motion-all-300ms);
  position: relative;
  overflow: hidden;
}

.assembly-preset-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--palette-blue-402), var(--palette-violet-337));
  opacity: 0;
  transition: var(--motion-opacity-300ms);
}

.assembly-preset-card:hover::before {
  opacity: 1;
}

.assembly-preset-card:hover {
  border-color: var(--primary-color, var(--palette-blue-402));
  box-shadow: var(--shadow-offset-0-8-24) var(--palette-blue-402-a15);
  transform: translateY(-4px);
}

.assembly-preset-card.has-assist {
  border-color: var(--palette-violet-337);
}

.assembly-preset-card.has-assist::before {
  background: linear-gradient(90deg, var(--palette-violet-337), var(--palette-rose-396));
}

.assembly-preset-card.is-compact {
  padding: var(--spacing-md);
}

.preset-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--spacing-sm);
}

.preset-name {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--text-primary, var(--palette-blue-890));
  margin: 0;
  flex: 1;
  line-height: var(--line-height-1-3);
}

.region-badge {
  font-size: var(--font-size-2xl);
  line-height: 1;
}

.preset-description {
  font-size: var(--font-size-base);
  color: var(--text-secondary, var(--palette-slate-539));
  margin-bottom: var(--spacing-md);
  line-height: 1.5;
}

.preset-visual {
  background: var(--surface-primary, var(--palette-slate-20));
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.component-chain {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
}

.component-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--spacing-xs) var(--spacing-sm);
  background: var(--surface-secondary, var(--palette-white));
  border: 2px solid var(--border-color-light, var(--palette-slate-90));
  border-radius: var(--radius-sm);
  min-width: 50px;
}

.role-tractor {
  border-color: var(--palette-blue-402);
  background: var(--palette-blue-31);
}

.role-module,
.role-gooseneck,
.role-deck,
.role-bogie {
  border-color: var(--palette-purple-622);
  background: var(--palette-magenta-71);
}

.role-assist {
  border-color: var(--palette-violet-337);
  background: var(--palette-violet-24);
}

.block-icon {
  font-size: var(--font-size-2xl);
  line-height: 1;
}

.block-label {
  font-size: var(--font-size-11px);
  font-weight: var(--font-weight-bold);
  color: var(--text-tertiary, var(--palette-slate-351));
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-0-05em);
}

.assist-indicator {
  position: relative;
  padding-left: var(--spacing-md);
}

.assist-indicator::before {
  content: '→';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-tertiary, var(--palette-slate-351));
  font-size: var(--font-size-lg);
}

.preset-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-sm);
}

.component-count {
  display: flex;
  gap: 6px;
}

.meta-label {
  color: var(--text-tertiary, var(--palette-slate-351));
  font-weight: var(--font-weight-medium);
}

.meta-value {
  color: var(--text-secondary, var(--palette-slate-539));
  font-weight: var(--font-weight-semibold);
}

.use-case-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.use-case-tag {
  display: inline-block;
  padding: var(--spacing-2xs) var(--spacing-10px);
  background: var(--info-bg, var(--palette-sky-63));
  color: var(--info-color, var(--palette-sky-678));
  border-radius: var(--radius-lg);
  font-size: var(--font-size-11px);
  font-weight: var(--font-weight-semibold);
  text-transform: capitalize;
}

.assist-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: var(--spacing-6px) var(--spacing-sm);
  background: linear-gradient(135deg, var(--palette-violet-24) 0%, var(--palette-violet-45-s91) 100%);
  border: 1px solid var(--palette-violet-149);
  border-radius: var(--radius-md);
  color: var(--palette-violet-422);
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-xs);
  align-self: flex-start;
}

.assist-badge .icon {
  font-size: var(--font-size-base);
}

.btn-apply {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-20px);
  background: linear-gradient(135deg, var(--palette-blue-402) 0%, var(--palette-blue-467) 100%);
  color: var(--palette-white);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--font-size-15px);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
  transition: var(--motion-all-200ms);
  box-shadow: var(--shadow-offset-0-2-8) var(--palette-blue-402-a20);
}

.btn-apply:hover {
  background: linear-gradient(135deg, var(--palette-blue-467) 0%, var(--palette-blue-520) 100%);
  box-shadow: var(--shadow-offset-0-4-12) var(--palette-blue-402-a30);
  transform: translateY(-1px);
}

.btn-apply:active {
  transform: translateY(0);
}

.has-assist .btn-apply {
  background: linear-gradient(135deg, var(--palette-violet-337) 0%, var(--palette-violet-422) 100%);
}

.is-compact .btn-apply {
  padding: var(--spacing-10px) var(--spacing-md);
  font-size: var(--font-size-base);
}

.has-assist .btn-apply:hover {
  background: linear-gradient(135deg, var(--palette-violet-422) 0%, var(--palette-violet-496) 100%);
}

.is-compact .preset-visual {
  padding: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
}

.is-compact .component-block {
  padding: var(--spacing-6px) var(--spacing-10px);
  min-width: 40px;
}
</style>

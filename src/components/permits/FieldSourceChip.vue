<template>
    <span class="source-chip" :class="`source-${source.toLowerCase()}`" :title="tooltip">
        <component :is="iconComponent" :size="10" />
        <span class="source-label">{{ label }}</span>
    </span>
</template>

<script setup>
import { computed, markRaw } from 'vue';
import { PhCpu, PhPencil, PhCalculator, PhQuestion } from '@phosphor-icons/vue';

const props = defineProps({
    meta: {
        type: Object,
        default: null
    }
});

const source = computed(() => {
    return props.meta?.source || 'MANUAL';
});

const label = computed(() => {
    if (source.value === 'ENGINEERING') return 'Eng';
    if (source.value === 'MANUAL') return 'Manual';
    if (source.value === 'CALCULATED') return 'Calc';
    return source.value;
});

const iconComponent = computed(() => {
    if (source.value === 'ENGINEERING') return markRaw(PhCpu);
    if (source.value === 'MANUAL') return markRaw(PhPencil);
    if (source.value === 'CALCULATED') return markRaw(PhCalculator);
    return markRaw(PhQuestion);
});

const tooltip = computed(() => {
    if (!props.meta) return 'Manual input';
    
    let text = `Source: ${source.value}`;
    if (props.meta.calcJobId) {
        text += `\nCalc Job: ${props.meta.calcJobId.substring(0, 8)}`;
    }
    if (props.meta.syncedAt) {
        text += `\nSynced: ${new Date(props.meta.syncedAt).toLocaleString()}`;
    }
    return text;
});
</script>

<style scoped>
.source-chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: var(--spacing-2px) var(--spacing-6px);
    border-radius: var(--radius-4px);
    font-size: var(--font-size-10px);
    font-weight: var(--font-weight-bold);
    text-transform: uppercase;
    letter-spacing: var(--letter-spacing-0-3px);
}

.source-engineering {
    background: var(--palette-sky-459-a10);
    color: var(--palette-sky-459);
}

.source-manual {
    background: var(--palette-magenta-578-a10);
    color: var(--palette-magenta-578);
}

.source-calculated {
    background: var(--palette-green-508-a10);
    color: var(--palette-green-508);
}

.source-chip i {
    font-size: var(--font-size-10px);
}

.source-label {
    font-size: var(--font-size-9px);
}
</style>

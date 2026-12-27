<template>
    <div class="input-with-source">
        <div class="input-header">
            <label v-if="label">{{ label }}</label>
            <FieldSourceChip 
                v-if="meta" 
                :meta="meta"
            />
        </div>
        <slot></slot>
        <div v-if="showOverrideWarning || meta?.source === 'ENGINEERING'" class="override-warning">
            <i class="bi bi-exclamation-triangle"></i>
            <span>Editing will override engineering data</span>
        </div>
    </div>
</template>

<script setup>
import FieldSourceChip from '@/components/permits/FieldSourceChip.vue';

defineProps({
    label: {
        type: String,
        default: ''
    },
    meta: {
        type: Object,
        default: null
    },
    showOverrideWarning: {
        type: Boolean,
        default: false
    }
});
</script>

<style scoped>
.input-with-source {
    margin-bottom: var(--spacing-md);
}

.input-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-2xs);
}

.input-header label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
}

.override-warning {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: var(--spacing-2xs);
    padding: var(--spacing-2xs) var(--spacing-xs);
    background: var(--warning-bg);
    border: 1px solid var(--warning);
    border-radius: var(--radius-4px);
    font-size: var(--font-size-11px);
    color: var(--warning);
    font-weight: var(--font-weight-medium);
}

.override-warning i {
    font-size: var(--font-size-xs);
}
</style>

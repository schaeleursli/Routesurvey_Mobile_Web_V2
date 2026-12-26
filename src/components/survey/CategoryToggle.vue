<template>
    <div class="category-toggle">
        <label class="toggle-label" v-if="label">{{ label }}</label>
        <div class="toggle-container">
            <button 
                type="button"
                class="toggle-option obstruction"
                :class="{ active: modelValue === 'obstruction' }"
                @click="updateValue('obstruction')"
            >
                <i class="bi bi-exclamation-triangle-fill"></i>
                <span>Obstruction</span>
            </button>
            <button 
                type="button"
                class="toggle-option observation"
                :class="{ active: modelValue === 'observation' }"
                @click="updateValue('observation')"
            >
                <i class="bi bi-eye-fill"></i>
                <span>Observation</span>
            </button>
        </div>
        <div v-if="error" class="error-message">
            <i class="bi bi-exclamation-circle"></i> {{ error }}
        </div>
    </div>
</template>

<script setup>
defineProps({
    modelValue: {
        type: String,
        default: null
    },
    label: {
        type: String,
        default: ''
    },
    error: {
        type: String,
        default: ''
    }
});

const emit = defineEmits(['update:modelValue']);

const updateValue = (val) => {
    emit('update:modelValue', val);
};
</script>

<style scoped>
.category-toggle {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    width: 100%;
}

.toggle-label {
    font-size: var(--font-size-0-75rem);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
    color: var(--text-secondary);
    letter-spacing: var(--letter-spacing-0-05em);
}

.toggle-container {
    display: flex;
    background-color: var(--bg-surface-2);
    border-radius: var(--radius-md);
    padding: var(--spacing-2xs);
    gap: 4px;
    border: 1px solid var(--border);
}

.toggle-option {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: var(--spacing-xs) var(--spacing-sm);
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--text-secondary);
    font-size: var(--font-size-0-9rem);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
    transition: var(--motion-all-200ms);
}

.toggle-option:hover {
    background-color: var(--bg-hover);
    color: var(--text-primary);
}

/* Active States */
.toggle-option.active {
    background-color: var(--bg-surface);
    box-shadow: var(--shadow-offset-0-1-3) var(--palette-black-a10);
    font-weight: var(--font-weight-semibold);
}

.toggle-option.obstruction.active {
    color: var(--error); /* Red/Orange for obstruction */
    background-color: var(--palette-red-29); /* Light red tint */
    border: 1px solid var(--error-light);
}

.toggle-option.observation.active {
    color: var(--primary); /* Blue/Green for observation */
    background-color: var(--palette-blue-29-s100); /* Light blue tint */
    border: 1px solid var(--primary-light);
}

.error-message {
    font-size: var(--font-size-0-8rem);
    color: var(--error);
    display: flex;
    align-items: center;
    gap: 4px;
}
</style>

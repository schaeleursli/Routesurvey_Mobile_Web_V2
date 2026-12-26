<template>
    <button 
        class="base-fab" 
        :class="[`base-fab--${variant}`, { 'base-fab--disabled': disabled }]"
        :disabled="disabled"
        @click="handleClick"
        :title="title"
    >
        <slot name="icon">
            <PhPlus :size="24" weight="bold" class="base-fab__icon" />
        </slot>
        <slot></slot>
    </button>
</template>

<script setup>
import { PhPlus } from '@phosphor-icons/vue';

const props = defineProps({
    variant: {
        type: String,
        default: 'primary',
        validator: (value) => ['primary', 'secondary', 'danger', 'success'].includes(value)
    },
    disabled: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: ''
    }
})

const emit = defineEmits(['click'])

const handleClick = (event) => {
    if (!props.disabled) {
        emit('click', event)
    }
}
</script>

<style scoped>
.base-fab {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    width: 3.5rem;
    height: 3.5rem;
    border-radius: var(--radius-50pct);
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: var(--shadow-offset-0-4-12) var(--palette-black-a15);
    transition: var(--motion-all-300ms-spring);
    z-index: var(--layer-1000);
}

.base-fab:hover:not(.base-fab--disabled) {
    transform: scale(1.1) translateY(-2px);
    box-shadow: var(--shadow-offset-0-8-16) var(--palette-black-a20);
}

.base-fab:active:not(.base-fab--disabled) {
    transform: scale(0.95);
    box-shadow: var(--shadow-offset-0-2-8) var(--palette-black-a12);
}

.base-fab__icon {
    font-size: var(--font-size-1-5rem);
}

/* Variants */
.base-fab--primary {
    background: var(--accent);
    color: var(--palette-white);
}

.base-fab--secondary {
    background: var(--bg-surface);
    color: var(--text-primary);
    border: 1px solid var(--border);
}

.base-fab--danger {
    background: var(--error);
    color: var(--palette-white);
}

.base-fab--success {
    background: var(--success, var(--palette-emerald-547));
    color: var(--palette-white);
}

.base-fab--disabled {
    opacity: 0.6;
    cursor: not-allowed;
    box-shadow: none;
}
</style>

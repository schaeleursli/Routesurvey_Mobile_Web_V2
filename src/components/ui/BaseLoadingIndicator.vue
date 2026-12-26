<template>
    <div :class="['loading-indicator', size, variant, { 'inline': inline }]">
        <div class="spinner" :class="spinnerClass"></div>
        <span v-if="message" class="loading-message">{{ message }}</span>
    </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
    // Size variants
    size: {
        type: String,
        default: 'medium',
        validator: (value) => ['small', 'medium', 'large', 'xlarge'].includes(value)
    },
    // Visual variants
    variant: {
        type: String,
        default: 'primary',
        validator: (value) => ['primary', 'secondary', 'success', 'warning', 'error', 'info'].includes(value)
    },
    // Display mode
    inline: {
        type: Boolean,
        default: false
    },
    // Loading message
    message: {
        type: String,
        default: ''
    },
    // Spinner type
    type: {
        type: String,
        default: 'spinner',
        validator: (value) => ['spinner', 'dots', 'pulse'].includes(value)
    }
});

const spinnerClass = computed(() => {
    return {
        'spinner': props.type === 'spinner',
        'dots': props.type === 'dots',
        'pulse': props.type === 'pulse'
    };
});
</script>

<style scoped>
/* Design System CSS Variables */
:root {
    --bg-base: var(--palette-slate-20);
    --bg-surface: var(--palette-white);
    --bg-elevated: var(--palette-slate-39);
    --text-primary: var(--palette-blue-831);
    --text-secondary: var(--palette-slate-539);
    --accent: var(--palette-route-blue);
    --accent-hover: var(--palette-sky-606);
    --border: var(--palette-slate-90);
    --success: var(--palette-teal-649);
    --warning: var(--palette-amber-488);
    --error: var(--palette-rose-424);
    --info: var(--palette-blue-402);

    /* Spacing Scale */
    --spacing-2xs: 4px;
    --spacing-xs: 8px;
    --spacing-sm: 12px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    --spacing-2xl: 48px;
}

/* Dark mode overrides */
[data-bs-theme="dark"] {
    --bg-base: var(--palette-blue-888);
    --bg-surface: var(--palette-blue-825);
    --bg-elevated: var(--palette-blue-733);
    --text-primary: var(--palette-blue-20);
    --text-secondary: var(--palette-slate-349);
    --border: var(--palette-slate-655);
}

.loading-indicator {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-md);
    color: var(--text-secondary);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
}

.loading-indicator.inline {
    flex-direction: row;
    gap: var(--spacing-sm);
}

.loading-message {
    color: var(--text-secondary);
    font-size: inherit;
    font-weight: inherit;
    text-align: center;
}

/* Size variants */
.loading-indicator.small {
    gap: var(--spacing-xs);
    font-size: var(--font-size-xs);
}

.loading-indicator.medium {
    gap: var(--spacing-md);
    font-size: var(--font-size-base);
}

.loading-indicator.large {
    gap: var(--spacing-lg);
    font-size: var(--font-size-lg);
}

.loading-indicator.xlarge {
    gap: var(--spacing-xl);
    font-size: var(--font-size-xl);
}

/* Spinner Styles */
.spinner {
    border-radius: var(--radius-50pct);
    animation: spin 1s linear infinite;
}

.spinner.spinner {
    border: 3px solid var(--border);
    border-top-color: var(--accent);
}

.spinner.dots {
    width: 8px;
    height: 8px;
    background: var(--accent);
    border-radius: var(--radius-50pct);
    animation: dots 1.4s ease-in-out infinite both;
}

.spinner.pulse {
    background: var(--accent);
    border-radius: var(--radius-50pct);
    animation: pulse 1.5s ease-in-out infinite;
}

/* Size-specific spinner dimensions */
.loading-indicator.small .spinner.spinner {
    width: 16px;
    height: 16px;
    border-width: 2px;
}

.loading-indicator.medium .spinner.spinner {
    width: 24px;
    height: 24px;
    border-width: 3px;
}

.loading-indicator.large .spinner.spinner {
    width: 32px;
    height: 32px;
    border-width: 4px;
}

.loading-indicator.xlarge .spinner.spinner {
    width: 40px;
    height: 40px;
    border-width: 4px;
}

/* Dots animation */
@keyframes dots {
    0%,
    80%,
    100% {
        transform: scale(0);
        opacity: 0.5;
    }

    40% {
        transform: scale(1);
        opacity: 1;
    }
}

/* Pulse animation */
@keyframes pulse {
    0% {
        transform: scale(0.95);
        opacity: 0.7;
    }

    70% {
        transform: scale(1);
        opacity: 1;
    }

    100% {
        transform: scale(0.95);
        opacity: 0.7;
    }
}

/* Spin animation */
@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

/* Color variants */
.loading-indicator.primary .spinner.spinner {
    border-top-color: var(--accent);
}

.loading-indicator.secondary .spinner.spinner {
    border-top-color: var(--text-secondary);
}

.loading-indicator.success .spinner.spinner {
    border-top-color: var(--success);
}

.loading-indicator.warning .spinner.spinner {
    border-top-color: var(--warning);
}

.loading-indicator.error .spinner.spinner {
    border-top-color: var(--error);
}

.loading-indicator.info .spinner.spinner {
    border-top-color: var(--info);
}

/* Dots and pulse color variants */
.loading-indicator.primary .spinner.dots,
.loading-indicator.primary .spinner.pulse {
    background: var(--accent);
}

.loading-indicator.secondary .spinner.dots,
.loading-indicator.secondary .spinner.pulse {
    background: var(--text-secondary);
}

.loading-indicator.success .spinner.dots,
.loading-indicator.success .spinner.pulse {
    background: var(--success);
}

.loading-indicator.warning .spinner.dots,
.loading-indicator.warning .spinner.pulse {
    background: var(--warning);
}

.loading-indicator.error .spinner.dots,
.loading-indicator.error .spinner.pulse {
    background: var(--error);
}

.loading-indicator.info .spinner.dots,
.loading-indicator.info .spinner.pulse {
    background: var(--info);
}

/* Inline specific styles */
.loading-indicator.inline .loading-message {
    text-align: left;
}

/* Responsive adjustments */
@media (width <= 768px) {
    .loading-indicator {
        font-size: var(--font-size-sm);
    }

    .loading-indicator.small {
        font-size: var(--font-size-11px);
    }

    .loading-indicator.large {
        font-size: var(--font-size-15px);
    }

    .loading-indicator.xlarge {
        font-size: var(--font-size-lg);
    }
}
</style>

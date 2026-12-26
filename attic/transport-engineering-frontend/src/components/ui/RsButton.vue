<template>
  <button
    :class="['rs-button', variant, size, { loading }]"
    :disabled="disabled || loading"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="loader"></span>
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
}>()

defineEmits<{
  click: [event: MouseEvent]
}>()
</script>

<style scoped>
.rs-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: var(--motion-all-fast);
  font-size: var(--font-size-base);
}

.rs-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Variants */
.primary {
  background: var(--color-primary);
  color: var(--palette-white);
}

.primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.secondary {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.secondary:hover:not(:disabled) {
  background: var(--color-border);
}

.ghost {
  background: transparent;
  color: var(--color-text);  
}

.ghost:hover:not(:disabled) {
  background: var(--color-surface);
}

.danger {
  background: var(--color-error);
  color: var(--palette-white);
}

/* Sizes */
.sm {
  padding: var(--spacing-6px) var(--spacing-12px);
  font-size: var(--font-size-xs);
}

.md {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: var(--font-size-base);
}

.lg {
  padding: var(--spacing-12px) var(--spacing-lg);
  font-size: var(--font-size-lg);
}

/* Loading */
.loading {
  position: relative;
  color: transparent;
}

.loader {
  position: absolute;
  width: 16px;
  height: 16px;
  border: 2px solid var(--palette-white-a30);
  border-top-color: var(--palette-white);
  border-radius: var(--radius-50pct);
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

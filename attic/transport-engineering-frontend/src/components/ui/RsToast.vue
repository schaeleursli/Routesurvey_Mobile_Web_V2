<template>
  <Teleport to="body">
    <div class="toast-container">
      <TransitionGroup name="toast">
        <div
          v-for="toast in appStore.toasts"
          :key="toast.id"
          :class="['toast', toast.type]"
          @click="appStore.removeToast(toast.id)"
        >
          <span class="toast-icon">
            <template v-if="toast.type === 'success'">✓</template>
            <template v-else-if="toast.type === 'error'">✕</template>
            <template v-else-if="toast.type === 'warning'">⚠</template>
            <template v-else>ℹ</template>
          </span>
          <span class="toast-message">{{ toast.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: var(--layer-9999);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-offset-0-4-12) var(--palette-black-a15);
  min-width: 300px;
  max-width: 500px;
  pointer-events: auto;
  cursor: pointer;
}

.toast-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: var(--radius-50pct);
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-xs);
}

.toast-message {
  flex: 1;
  font-size: var(--font-size-base);
}

.success {
  border-left: 4px solid var(--color-success);
}

.success .toast-icon {
  background: var(--color-success);
  color: var(--palette-white);
}

.error {
  border-left: 4px solid var(--color-error);
}

.error .toast-icon {
  background: var(--color-error);
  color: var(--palette-white);
}

.warning {
  border-left: 4px solid var(--color-warning);
}

.warning .toast-icon {
  background: var(--color-warning);
  color: var(--palette-white);
}

.info {
  border-left: 4px solid var(--color-primary);
}

.info .toast-icon {
  background: var(--color-primary);
  color: var(--palette-white);
}

/* Transitions */
.toast-enter-active,
.toast-leave-active {
  transition: var(--motion-all-300ms);
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(-100px);
}
</style>

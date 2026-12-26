<template>
  <div class="onboarding-shell">
    <EngineeringBackground />
    
    <div class="progress-bar-container">
        <div class="progress-bar" :style="{ width: progress + '%' }"></div>
    </div>
    
    <div class="content-wrapper">
        <slot></slot>
    </div>

    <!-- Navigation Slot (Buttons usually) -->
    <div class="footer-nav" v-if="$slots.footer">
        <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
import EngineeringBackground from './EngineeringBackground.vue';

defineProps({
    progress: {
        type: Number,
        default: 0
    }
});
</script>

<style scoped>
.onboarding-shell {
    min-height: 100vh;
    /* Keep the background transparent for the animation. */
    display: flex;
    flex-direction: column;
    position: relative;
    overflow-x: hidden;
}

.progress-bar-container {
    height: 4px;
    background: var(--bg-alt, var(--palette-blue-86));
    width: 100%;
    position: relative;
    z-index: var(--layer-10);
}

.progress-bar {
    height: 100%;
    background: var(--accent, var(--palette-blue-473));
    transition: var(--motion-width-300ms);
}

.content-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    max-width: 600px;
    margin: 0 auto;
    width: 100%;
    position: relative;
    z-index: var(--layer-10);
}

.footer-nav {
    padding: 2rem;
    background: var(--bg-surface, var(--palette-white));
    border-top: 1px solid var(--border, var(--palette-blue-86));
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: var(--layer-10);
}
</style>

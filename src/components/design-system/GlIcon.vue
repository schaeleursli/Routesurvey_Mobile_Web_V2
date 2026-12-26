<script setup>

defineProps({
  name: {
    type: String, // standardized name if we go that route, or we can use slots/component passing
    required: false
  },
  size: {
    type: [Number, String],
    default: 20
  },
  weight: {
    type: String, // 'regular', 'bold', 'fill', etc.
    default: 'regular'
  },
  spin: {
    type: Boolean,
    default: false
  }
});

// For now, let's just make this a pass-through that ensures consistent sizing/coloring class application
// and allows for future "name" string lookup if we build a registry.
</script>

<template>
  <i class="gl-icon" :style="{ fontSize: size + 'px', display: 'inline-flex', alignItems: 'center' }">
    <!-- Slot for direct component usage (Preferred for tree-shaking) -->
    <slot></slot>
  </i>
</template>

<style scoped>
.gl-icon {
  line-height: 1;
  vertical-align: middle;
}
</style>

<template>
  <nav class="help-center-nav">
    <router-link v-for="item in navItems" :key="item.path" :to="item.path" class="nav-item" active-class="active">
      {{ $t(item.label) }}
    </router-link>
  </nav>
</template>

<script setup>
const navItems = [
  { path: '/help-center', label: 'Home' },
  { path: '/help-center/quick-start', label: 'Quick Start' },
  { path: '/help-center/tutorials', label: 'Tutorials' },
  { path: '/help-center/best-practices', label: 'Best Practices' },
  { path: '/help-center/faqs', label: 'FAQs' },
  { path: '/help-center/book-call', label: 'Book a Call' },
  { path: '/help-center/contact-support', label: 'Contact Support' }
]
</script>

<style scoped>
.help-center-nav {
  background: var(--palette-white);
  padding: 1rem;
  margin-bottom: 2rem;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-offset-0-2-4) var(--palette-black-a10);
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.nav-item {
  color: var(--palette-gray-600);
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-4px);
  transition: var(--motion-all-200ms);
}

.nav-item:hover {
  background: var(--palette-slate-24);
  color: var(--accent);
}

.nav-item.active {
  background: var(--accent);
  color: var(--palette-white);
}

@media (width <= 768px) {
  .help-center-nav {
    flex-direction: column;
    gap: 0.5rem;
  }

  .nav-item {
    width: 100%;
    text-align: center;
  }
}
</style>
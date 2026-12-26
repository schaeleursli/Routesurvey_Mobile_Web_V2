<template>
  <teleport to="body">
    <transition name="modal">
      <div v-if="modelValue" class="modal-overlay" @click="close">
        <div class="catalog-browser-modal" @click.stop>
          <!-- Header -->
          <div class="modal-header">
            <h2 class="modal-title">Equipment Catalog</h2>
            <button class="btn-close" @click="close" aria-label="Close">
              ×
            </button>
          </div>
          
          <!-- Toolbar -->
          <div class="modal-toolbar">
            <div class="search-box">
              <input 
                v-model="searchTerm"
                type="text"
                placeholder="Search equipment..."
                class="search-input"
                @input="handleSearch"
              />
              <span class="search-icon">🔍</span>
            </div>
            
            <div class="filters">
              <select v-model="selectedRegion" class="filter-select">
                <option value="all">All Regions</option>
                <option value="US">🇺🇸 US</option>
                <option value="EU">🇪🇺 EU</option>
                <option value="Global">🌍 Global</option>
              </select>
              
              <button 
                v-if="multiSelect && selectedItems.length > 0"
                class="btn-clear-selection"
                @click="clearSelection"
              >
                Clear ({{ selectedItems.length }})
              </button>
            </div>
          </div>
          
          <!-- Category Tabs -->
          <div class="category-tabs">
            <button 
              v-for="cat in categories" 
              :key="cat.value"
              class="tab-button"
              :class="{ 'is-active': activeCategory === cat.value }"
              @click="activeCategory = cat.value"
            >
              <span class="tab-icon">{{ cat.icon }}</span>
              <span class="tab-label">{{ cat.label }}</span>
              <span v-if="getCategoryCount(cat.value) > 0" class="tab-count">
                {{ getCategoryCount(cat.value) }}
              </span>
            </button>
          </div>
          
          <!-- Content Area -->
          <div class="modal-content">
            <!--Loading State -->
            <div v-if="loading" class="loading-state">
              <div class="spinner"></div>
              <p>Loading catalog...</p>
            </div>
            
            <!-- Error State -->
            <div v-else-if="error" class="error-state">
              <p class="error-message">{{ error }}</p>
              <button class="btn-retry" @click="loadCatalog">Retry</button>
            </div>
            
            <!-- Empty State -->
            <div v-else-if="filteredItems.length === 0" class="empty-state">
              <p>No items found</p>
              <button v-if="searchTerm || selectedRegion !== 'all'" class="btn-clear-filters" @click="clearFilters">
                Clear Filters
              </button>
            </div>
            
            <!-- Item Grid -->
            <div v-else class="items-grid">
              <CatalogItemCard
                v-for="item in filteredItems"
                :key="item.id"
                :item="item"
                :selected="isSelected(item.id)"
                @select="handleSelect"
              />
            </div>
          </div>
          
          <!-- Footer -->
          <div class="modal-footer">
            <div class="footer-info">
              <span v-if="multiSelect && selectedItems.length > 0">
                {{ selectedItems.length }} item(s) selected
              </span>
              <span v-else-if="!multiSelect && selectedItems.length > 0">
                1 item selected
              </span>
            </div>
            
            <div class="footer-actions">
              <button class="btn btn-secondary" @click="close">
                Cancel
              </button>
              <button 
                class="btn btn-primary"
                :disabled="selectedItems.length === 0"
                @click="confirmSelection"
              >
                {{ multiSelect ? `Add ${selectedItems.length} Item(s)` : 'Add to Configuration' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useCatalog } from '@/composables/useCatalog';
import CatalogItemCard from './CatalogItemCard.vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  },
  mode: {
    type: String,
    default: 'all',
    validator: (value) => ['all', 'tractor', 'module', 'spmt', 'preset'].includes(value)
  },
  multiSelect: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'select']);

const { 
  tractors, modules, spmts, presets, allItems,
  loading, error,
  loadAll, filterByRegion
} = useCatalog();

const searchTerm = ref('');
const selectedRegion = ref('all');
const activeCategory = ref(props.mode === 'all' ? 'tractor' : props.mode);
const selectedItems = ref([]);

const categories = [
  { value: 'tractor', label: 'Tractors', icon: '🚛' },
  { value: 'module', label: 'Modules', icon: '▬' },
  { value: 'spmt', label: 'SPMTs', icon: '⚙️' },
  { value: 'preset', label: 'Presets', icon: '📋' }
];

const currentCategoryItems = computed(() => {
  switch (activeCategory.value) {
    case 'tractor':
      return tractors.value;
    case 'module':
      return modules.value;
    case 'spmt':
      return spmts.value;
    case 'preset':
      return presets.value;
    default:
      return allItems.value;
  }
});

const filteredItems = computed(() => {
  let items = currentCategoryItems.value;
  
  // Apply region filter
  if (selectedRegion.value !== 'all') {
    items = filterByRegion(items, selectedRegion.value);
  }
  
  // Apply search filter
  if (searchTerm.value && searchTerm.value.trim().length >= 2) {
    const term = searchTerm.value.toLowerCase();
    items = items.filter(item => 
      item.name.toLowerCase().includes(term) ||
      item.manufacturer?.toLowerCase().includes(term) ||
      item.model?.toLowerCase().includes(term) ||
      item.description?.toLowerCase().includes(term)
    );
  }
  
  return items;
});

const getCategoryCount = (category) => {
  switch (category) {
    case 'tractor':
      return tractors.value.length;
    case 'module':
      return modules.value.length;
    case 'spmt':
      return spmts.value.length;
    case 'preset':
      return presets.value.length;
    default:
      return 0;
  }
};

const isSelected = (itemId) => {
  return selectedItems.value.some(item => item.id === itemId);
};

const handleSelect = (item) => {
  if (props.multiSelect) {
    const index = selectedItems.value.findIndex(i => i.id === item.id);
    if (index > -1) {
      selectedItems.value.splice(index, 1);
    } else {
      selectedItems.value.push(item);
    }
  } else {
    selectedItems.value = [item];
  }
};

const clearSelection = () => {
  selectedItems.value = [];
};

const clearFilters = () => {
  searchTerm.value = '';
  selectedRegion.value = 'all';
};

const handleSearch = () => {
  // Debounced search handled by computed property
};

const confirmSelection = () => {
  if (selectedItems.value.length > 0) {
    emit('select', props.multiSelect ? selectedItems.value : selectedItems.value[0]);
    close();
  }
};

const close = () => {
  emit('update:modelValue', false);
  // Reset state on close
  setTimeout(() => {
    selectedItems.value = [];
    searchTerm.value = '';
    selectedRegion.value = 'all';
  }, 300);
};

const loadCatalog = async () => {
  try {
    await loadAll();
  } catch (err) {
    console.error('Failed to load catalog:', err);
  }
};

// Load catalog when modal opens
watch(() => props.modelValue, (isOpen) => {
  if (isOpen && allItems.value.length === 0) {
    loadCatalog();
  }
});

// Set initial category based on mode prop
watch(() => props.mode, (newMode) => {
  if (newMode && newMode !== 'all') {
    activeCategory.value = newMode;
  }
}, { immediate: true });

onMounted(() => {
  if (props.modelValue) {
    loadCatalog();
  }
});
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: var(--palette-black-a60);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--layer-9999);
  padding: var(--spacing-20px);
}

.catalog-browser-modal {
  background: var(--surface-primary, var(--palette-white));
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 1200px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-offset-0-20-60) var(--palette-black-a30);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg) var(--spacing-28px);
  border-bottom: 1px solid var(--border-color, var(--palette-slate-90));
}

.modal-title {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  color: var(--text-primary, var(--palette-blue-890));
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  font-size: var(--font-size-4xl);
  line-height: 1;
  color: var(--text-tertiary, var(--palette-slate-351));
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  transition: var(--motion-all-200ms);
}

.btn-close:hover {
  background: var(--surface-tertiary, var(--palette-slate-41));
  color: var(--text-primary, var(--palette-blue-890));
}

.modal-toolbar {
  display: flex;
  gap: 16px;
  padding: var(--spacing-md) var(--spacing-28px);
  background: var(--surface-secondary, var(--palette-slate-20));
  border-bottom: 1px solid var(--border-color-light, var(--palette-slate-41));
}

.search-box {
  flex: 1;
  position: relative;
}

.search-input {
  width: 100%;
  padding: var(--spacing-10px) var(--spacing-40px) var(--spacing-10px) var(--spacing-md);
  border: 2px solid var(--border-color, var(--palette-slate-90));
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  transition: var(--motion-border-color-200ms);
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color, var(--palette-blue-402));
}

.search-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  font-size: var(--font-size-xl);
}

.filters {
  display: flex;
  gap: 12px;
  align-items: center;
}

.filter-select {
  padding: var(--spacing-10px) var(--spacing-md);
  border: 2px solid var(--border-color, var(--palette-slate-90));
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  background: var(--palette-white);
  cursor: pointer;
  min-width: 150px;
}

.btn-clear-selection {
  padding: var(--spacing-10px) var(--spacing-md);
  background: var(--warning-bg, var(--palette-amber-112));
  color: var(--warning-color, var(--palette-orange-686));
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  white-space: nowrap;
}

.category-tabs {
  display: flex;
  gap: 8px;
  padding: var(--spacing-md) var(--spacing-28px);
  border-bottom: 2px solid var(--border-color-light, var(--palette-slate-41));
  overflow-x: auto;
}

.tab-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: var(--spacing-10px) var(--spacing-20px);
  background: none;
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  color: var(--text-secondary, var(--palette-slate-539));
  cursor: pointer;
  transition: var(--motion-all-200ms);
  white-space: nowrap;
}

.tab-button:hover {
  background: var(--surface-tertiary, var(--palette-slate-41));
  color: var(--text-primary, var(--palette-blue-890));
}

.tab-button.is-active {
  background: var(--primary-bg-subtle, var(--palette-blue-31));
  border-color: var(--primary-color, var(--palette-blue-402));
  color: var(--primary-color, var(--palette-blue-402));
}

.tab-icon {
  font-size: var(--font-size-xl);
}

.tab-count {
  padding: var(--spacing-2px) var(--spacing-xs);
  background: var(--badge-bg, var(--palette-slate-90));
  border-radius: var(--radius-lg);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
}

.tab-button.is-active .tab-count {
  background: var(--primary-color, var(--palette-blue-402));
  color: var(--palette-white);
}

.modal-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg) var(--spacing-28px);
  min-height: 400px;
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: var(--text-secondary, var(--palette-slate-539));
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid var(--border-color-light, var(--palette-slate-41));
  border-top-color: var(--primary-color, var(--palette-blue-402));
  border-radius: var(--radius-50pct);
  animation: spin 1s linear infinite;
  margin-bottom: var(--spacing-md);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-message {
  color: var(--error-color, var(--palette-red-494));
  margin-bottom: var(--spacing-md);
}

.btn-retry,
.btn-clear-filters {
  padding: var(--spacing-10px) var(--spacing-20px);
  background: var(--primary-color, var(--palette-blue-402));
  color: var(--palette-white);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-20px) var(--spacing-28px);
  border-top: 1px solid var(--border-color, var(--palette-slate-90));
  background: var(--surface-secondary, var(--palette-slate-20));
}

.footer-info {
  font-size: var(--font-size-base);
  color: var(--text-secondary, var(--palette-slate-539));
  font-weight: var(--font-weight-medium);
}

.footer-actions {
  display: flex;
  gap: 12px;
}

.btn {
  padding: var(--spacing-sm) var(--spacing-lg);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--font-size-15px);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: var(--motion-all-200ms);
}

.btn-secondary {
  background: var(--surface-tertiary, var(--palette-slate-41));
  color: var(--text-primary, var(--palette-blue-890));
}

.btn-secondary:hover {
  background: var(--surface-quaternary, var(--palette-slate-90));
}

.btn-primary {
  background: var(--primary-color, var(--palette-blue-402));
  color: var(--palette-white);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-color-hover, var(--palette-blue-467));
}

/* Modal Transitions */
.modal-enter-active,
.modal-leave-active {
  transition: var(--motion-opacity-300ms);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .catalog-browser-modal,
.modal-leave-active .catalog-browser-modal {
  transition: var(--motion-transform-300ms);
}

.modal-enter-from .catalog-browser-modal,
.modal-leave-to .catalog-browser-modal {
  transform: scale(0.9);
}

/* Responsive */
@media (width <= 768px) {
  .catalog-browser-modal {
    max-width: 100%;
    max-height: 100vh;
    border-radius: 0;
  }
  
  .items-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-toolbar {
    flex-direction: column;
  }
  
  .search-box {
    width: 100%;
  }
}
</style>

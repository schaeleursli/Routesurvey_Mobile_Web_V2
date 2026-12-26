<template>
    <div class="base-pagination" v-if="totalPages > 1">
        <div class="pagination-controls">
            <!-- Previous Button -->
            <BaseButton :disabled="currentPage === 1" variant="ghost" size="small" @click="goToPrevious">
                <PhCaretLeft :size="16" />
                <span class="pagination-text">Previous</span>
            </BaseButton>

            <!-- Page Numbers -->
            <div class="page-numbers">
                <BaseButton v-for="page in visiblePages" :key="page"
                    :variant="page === currentPage ? 'primary' : 'ghost'" size="small" @click="goToPage(page)">
                    {{ page }}
                </BaseButton>
            </div>

            <!-- Next Button -->
            <BaseButton :disabled="currentPage === totalPages" variant="ghost" size="small" @click="goToNext">
                <span class="pagination-text">Next</span>
                <PhCaretRight :size="16" />
            </BaseButton>
        </div>

        <!-- Page Info -->
        <!-- <div class="pagination-info">
            <span class="page-info-text">
                Showing {{ startItem }}-{{ endItem }} of {{ totalItems }} {{ itemLabel }}
            </span>
        </div> -->
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue';
import BaseButton from './BaseButton.vue'

const props = defineProps({
    currentPage: {
        type: Number,
        required: true
    },
    totalPages: {
        type: Number,
        required: true
    },
    totalItems: {
        type: Number,
        required: true
    },
    itemsPerPage: {
        type: Number,
        required: true
    },
    itemLabel: {
        type: String,
        default: 'items'
    },
    maxVisiblePages: {
        type: Number,
        default: 5
    }
})

const emit = defineEmits(['page-change'])

// Computed properties

const visiblePages = computed(() => {
    const pages = []
    const maxVisible = props.maxVisiblePages
    const total = props.totalPages
    const current = props.currentPage

    if (total <= maxVisible) {
        // Show all pages if total is less than max visible
        for (let i = 1; i <= total; i++) {
            pages.push(i)
        }
    } else {
        // Calculate start and end of visible range
        let start = Math.max(1, current - Math.floor(maxVisible / 2))
        const end = Math.min(total, start + maxVisible - 1)

        // Adjust start if we're near the end
        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1)
        }

        // Add first page and ellipsis if needed
        if (start > 1) {
            pages.push(1)
            if (start > 2) {
                pages.push('...')
            }
        }

        // Add visible pages
        for (let i = start; i <= end; i++) {
            pages.push(i)
        }

        // Add last page and ellipsis if needed
        if (end < total) {
            if (end < total - 1) {
                pages.push('...')
            }
            pages.push(total)
        }
    }

    return pages
})

// Methods
const goToPage = (page) => {
    if (page !== '...' && page >= 1 && page <= props.totalPages && page !== props.currentPage) {
        emit('page-change', page)
    }
}

const goToPrevious = () => {
    if (props.currentPage > 1) {
        emit('page-change', props.currentPage - 1)
    }
}

const goToNext = () => {
    if (props.currentPage < props.totalPages) {
        emit('page-change', props.currentPage + 1)
    }
}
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

/* Dark mode pagination styling - now handled by parent panel footer */

.base-pagination {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-md);
    transition: var(--motion-all-200ms);
    position: relative;
}

.base-pagination::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-lg);
    background: linear-gradient(135deg, var(--palette-route-blue-a5) 0%, var(--palette-teal-649-a5) 100%);
    opacity: 0;
    transition: var(--motion-opacity-200ms);
    pointer-events: none;
}

.base-pagination:hover::before {
    opacity: 1;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    flex-wrap: wrap;
    justify-content: center;
}

.page-numbers {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
}

.pagination-text {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
}

.pagination-info {
    display: flex;
    align-items: center;
    justify-content: center;
}

.page-info-text {
    font-size: var(--font-size-base);
    color: var(--text-secondary);
    font-weight: var(--font-weight-normal);
}

/* Responsive Design */
@media (width <= 768px) {
    .base-pagination {
        padding: var(--spacing-sm);
        gap: var(--spacing-sm);
    }

    .pagination-controls {
        gap: var(--spacing-xs);
    }

    .pagination-text {
        display: none;
    }

    .page-info-text {
        font-size: var(--font-size-sm);
    }
}

@media (width <= 480px) {
    .base-pagination {
        padding: var(--spacing-xs);
    }

    .pagination-controls {
        gap: var(--spacing-2xs);
    }

    .page-numbers {
        gap: var(--spacing-2xs);
    }

    .page-info-text {
        font-size: var(--font-size-xs);
    }
}
</style>

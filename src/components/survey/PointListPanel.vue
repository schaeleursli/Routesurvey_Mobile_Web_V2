<template>
    <div class="point-list-panel">
        <!-- Header -->
        <div class="panel-header">
            <h4>Points ({{ store.filteredPoints.length }})</h4>
            <div class="search-box">
                <i class="bi bi-search"></i>
                <input 
                    type="text" 
                    v-model="searchQuery" 
                    placeholder="Search points..."
                    class="search-input"
                />
            </div>
        </div>

        <!-- List -->
        <div class="list-container" ref="listContainer">
            <template v-if="store.filteredPoints.length > 0">
                <div 
                    v-for="point in store.filteredPoints" 
                    :key="point.id"
                    class="point-item-wrapper"
                    :id="`point-${point.id}`"
                >
                    <div 
                        class="point-item"
                        :class="{ 
                            'active': point.id === store.activePointId,
                            'status-ready': point.workflowStatus === 'ready',
                            'status-reviewed': point.workflowStatus === 'reviewed',
                            'status-surveyed': point.workflowStatus === 'surveyed'
                        }"
                        @click="handlePointClick(point.id)"
                    >
                        <!-- Status Indicator (Left Border + Dot) -->
                        <div class="status-indicator">
                            <i v-if="point.workflowStatus === 'ready'" class="bi bi-check-circle-fill text-success"></i>
                            <i v-else-if="point.workflowStatus === 'reviewed'" class="bi bi-check-circle-fill text-warning"></i>
                            <i v-else-if="point.workflowStatus === 'surveyed'" class="bi bi-check-circle-fill text-info"></i>
                            <i v-else class="bi bi-circle text-muted"></i>
                        </div>

                        <!-- Content -->
                        <div class="point-content">
                            <div class="point-header">
                                <span class="point-type">{{ getPointLabel(point) }}</span>
                                <span class="point-distance">{{ formatDistance(point.distance_m) }}</span>
                            </div>
                            
                            <div class="point-meta">
                                <span class="badge kind" :class="point.category">
                                    {{ getCategoryLabel(point.category) }}
                                </span>
                                <span class="badge severity" :class="point.severity" v-if="point.severity">
                                    {{ point.severity }}
                                </span>
                            </div>

                            <div class="point-address" v-if="point.road?.display || point.roadName || point.address">
                                {{ point.road?.display || point.roadName || point.address }}
                            </div>
                        </div>

                        <!-- Chevron -->
                        <div class="point-action">
                            <i class="bi bi-chevron-right"></i>
                        </div>
                    </div>
                </div>
            </template>
             <div v-else class="empty-state">
                <i class="bi bi-geo-alt"></i>
                <p>No points match your filters</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';
import { useSurveyStore } from '@/stores/surveyStore';

const store = useSurveyStore();
const searchQuery = ref(''); // Note: Search logic needs integration with store filter
const listContainer = ref(null);

const formatDistance = (m) => {
    if (m === undefined || m === null) return '--';
    if (store.unitSystem === 'imperial') {
        const mi = m * 0.000621371;
        return `${mi.toFixed(2)} mi`;
    }
    return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
};

const getPointLabel = (point) => {
    const t = point.type;
    if (t === 'custom') return point.customLabel || 'Custom';
    return t ? t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Point';
};

const getCategoryLabel = (cat) => {
    if (cat === 'obstruction') return 'Obstruction';
    if (cat === 'observation') return 'Observation';
    return 'Uncategorized';
};

const handlePointClick = (id) => {
    store.setActivePoint(id);
};

// Scroll to active
watch(() => store.activePointId, async (newId) => {
    if (newId && listContainer.value) {
        await nextTick();
        const el = document.getElementById(`point-${newId}`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
});
</script>

<style scoped>
.point-list-panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    background-color: var(--bg-base);
    border-right: 1px solid var(--border);
}

.panel-header {
    padding: 1rem;
    border-bottom: 1px solid var(--border);
    background-color: var(--bg-surface);
}

.panel-header h4 {
    margin: 0 0 0.5rem;
    font-size: var(--font-size-0-95rem);
    font-weight: var(--font-weight-bold);
    text-transform: uppercase;
    color: var(--text-secondary);
    letter-spacing: var(--letter-spacing-0-5px);
}

.search-box {
    position: relative;
    display: flex;
    align-items: center;
}

.search-box i {
    position: absolute;
    left: 10px;
    color: var(--text-secondary);
    font-size: var(--font-size-0-9rem);
}

.search-input {
    width: 100%;
    padding: var(--spacing-xs) var(--spacing-xs) var(--spacing-xs) var(--spacing-xl);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    font-size: var(--font-size-0-9rem);
    background-color: var(--bg-surface-2);
    transition: var(--motion-all-200ms);
}
.search-input:focus {
    background-color: var(--bg-surface);
    border-color: var(--primary);
    outline: none;
    box-shadow: var(--shadow-offset-0-0-0-3) var(--tint-primary-a10);
}

.list-container {
    flex: 1;
    overflow-y: auto;
    padding: 0;
}

.point-item {
    display: flex;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    border-bottom: 1px solid var(--border-light);
    cursor: pointer;
    transition: var(--motion-background-color-200ms);
    gap: 12px;
    position: relative;
}

.point-item:hover {
    background-color: var(--bg-hover);
}

.point-item.active {
    background-color: var(--bg-active); 
    border-left: 4px solid var(--primary);
    padding-left: var(--spacing-sm); /* Adjust for border width */
}

/* Status Indicators */
.status-indicator {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
}
.status-indicator i { font-size: var(--font-size-1-1rem); }

.text-success { color: var(--palette-green-665); } /* Ready */
.text-warning { color: var(--palette-amber-520); } /* Reviewed */
.text-info { color: var(--palette-sky-539); }    /* Surveyed */
.text-muted { color: var(--text-tertiary); }

.point-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
}

.point-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.point-type {
    font-weight: var(--font-weight-semibold);
    font-size: var(--font-size-0-95rem);
    color: var(--text-primary);
}

.point-distance {
    font-size: var(--font-size-0-8rem);
    color: var(--text-secondary);
    font-family: var(--font-family-monospace);
    background: var(--bg-surface-2);
    padding: var(--spacing-2px) var(--spacing-6px);
    border-radius: var(--radius-4px);
}

.point-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}

.badge {
    padding: var(--spacing-2px) var(--spacing-6px);
    border-radius: var(--radius-4px);
    font-size: var(--font-size-0-7rem);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
    border: 1px solid transparent;
}

.badge.kind.obstruction {
    background: var(--palette-red-59);
    color: var(--palette-red-582);
    border-color: var(--palette-red-106);
}
.badge.kind.observation {
    background: var(--palette-sky-63);
    color: var(--palette-sky-678);
    border-color: var(--palette-sky-139);
}
.badge.kind.uncategorized {
    background: var(--palette-slate-41);
    color: var(--palette-slate-539);
    border-color: var(--palette-slate-90);
}

.badge.severity {
    font-size: var(--font-size-0-65rem);
    padding: var(--spacing-1px) var(--spacing-5px);
}
.badge.severity.high, .badge.severity.critical {
    background: var(--palette-red-27);
    color: var(--palette-rose-592);
    border: 1px solid var(--palette-red-100);
}
.badge.severity.medium {
    background: var(--palette-amber-39);
    color: var(--palette-orange-629);
    border: 1px solid var(--palette-amber-233);
}
.badge.severity.low {
    background: var(--palette-emerald-33);
    color: var(--palette-emerald-708);
    border: 1px solid var(--palette-emerald-149);
}

.point-address {
    font-size: var(--font-size-0-8rem);
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    margin-top: var(--spacing-2px);
}

.point-action {
    color: var(--text-tertiary);
    font-size: var(--font-size-0-9rem);
}
.point-item:hover .point-action { color: var(--text-secondary); }

.empty-state {
    padding: 3rem;
    text-align: center;
    color: var(--text-secondary);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
}
.empty-state i {
    font-size: var(--font-size-2-5rem);
    opacity: 0.3;
}
</style>

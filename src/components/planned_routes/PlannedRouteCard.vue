<template>
    <div class="route-card">
        <!-- Header Row -->
        <div class="route-header-row">
            <div class="route-title">{{ route.SurveyName || t('untitled') }}</div>
            <div class="route-start">{{ route.ClientName || t('noClientName') }}</div>
            <div class="route-end">{{ formatDate(route.SurveyDate) || t('noDateSet') }}</div>
            <div class="route-time">{{ formatDate(route.createdAt) }}</div>
            <button class="toggle-details-btn" @click="toggleExpanded">
                <span v-if="expanded">{{ t('viewLess') }}</span>
                <span v-else>{{ t('viewMore') }}</span>
            </button>
        </div>

        <!-- Collapsible Details -->
        <transition name="fade">
            <div v-if="expanded" class="route-details">
                <div class="route-summary">
                    <div class="route-summary-col">
                        <span class="badge badge-km">{{ route.CargoType || t('noCargoType') }}</span>
                        <div class="route-address">
                            <strong>{{ t('surveyStart') }}:</strong> {{ formatLocation(route.SurveyStart) ||
                                t('noStartPoint') }}
                        </div>
                    </div>
                    <div class="route-summary-col route-summary-center">
                        <div>{{ t('cargoWeight') }}: {{ route.CargoWeight || t('noDataFound') }}</div>
                        <div>{{ t('cargoLength') }}: {{ route.CargoLength || t('noDataFound') }}</div>
                        <div>{{ t('cargoWidth') }}: {{ route.CargoWidth || t('noDataFound') }}</div>
                        <div>{{ t('cargoHeight') }}: {{ route.CargoHeight || t('noDataFound') }}</div>
                        <div>{{ t('trailerType') }}: {{ route.TrailerType || t('noDataFound') }}</div>
                        <div>{{ t('trailerLength') }}: {{ route.TrailerLength || t('noDataFound') }}</div>
                    </div>
                    <div class="route-summary-col">
                        <span class="badge badge-km">{{ route.TrailerType || t('noTrailerType') }}</span>
                        <div class="route-address">
                            <strong>{{ t('surveyEnd') }}:</strong> {{ formatLocation(route.SurveyEnd) || t('noEndPoint')
                            }}
                        </div>
                    </div>
                </div>
                <div class="route-actions">
                    <button class="btn btn-danger" @click="$emit('delete', route)">{{ t('deletePlannedRoute')
                    }}</button>
                    <button class="btn btn-secondary" @click="viewPlannedRoute">{{ t('viewPlannedRoute') }}</button>
                    <button class="btn btn-primary" @click="editPlannedRoute">{{ t('editPlannedRoute') }}</button>
                </div>
                <div class="route-notes">
                    <div class="notes-section">
                        <h4>{{ t('surveyInstructions') }}</h4>
                        <p>{{ route.SurveyInstructions || t('noDataFound') }}</p>
                    </div>
                    <div class="notes-section">
                        <h4>{{ t('cargoNotes') }}</h4>
                        <p>{{ route.CargoNotes || t('noDataFound') }}</p>
                    </div>
                    <div class="notes-section">
                        <h4>{{ t('trailerNotes') }}</h4>
                        <p>{{ route.TrailerNotes || t('noDataFound') }}</p>
                    </div>
                </div>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const router = useRouter();

const props = defineProps({
    route: { type: Object, required: true }
});

const expanded = ref(false);

const toggleExpanded = () => {
    expanded.value = !expanded.value;
}

const formatDate = (dateString) => {
    if (!dateString) return null;
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString();
    } catch {
        return dateString;
    }
};

const formatLocation = (location) => {
    if (!location) return null;

    // Handle string format (legacy)
    if (typeof location === 'string') {
        return location;
    }

    // Handle object format (new)
    if (typeof location === 'object' && location.display_name) {
        return location.display_name;
    }

    return null;
};

const viewPlannedRoute = () => {
    router.push(`/planned-routes/view/${props.route.id}`);
};

const editPlannedRoute = () => {
    router.push(`/planned-routes/edit/${props.route.id}`);
};
</script>

<style scoped>
.route-card {
    background: var(--bs-body-bg);
    border-radius: var(--radius-18px);
    box-shadow: var(--shadow-offset-0-2-16) var(--palette-black-a7);
    margin-bottom: 1.1rem !important;
    padding: 0;
    overflow: hidden;
    transition: var(--motion-box-shadow-200ms);
    width: 100%;
    box-sizing: border-box;
}

.route-card:hover {
    box-shadow: var(--shadow-offset-0-4-32) var(--palette-black-a12);
}

.route-header-row {
    display: flex;
    align-items: center;
    padding: 1.2rem 2rem;
    gap: 1.2rem;
    background: var(--bs-body-bg);
    border-bottom: 1px solid var(--bs-border-color);
    font-weight: var(--font-weight-semibold);
    font-size: var(--font-size-1-13rem);
    color: var(--bs-body-color);
    overflow-x: auto;
}

.route-title {
    flex: 2;
    min-width: 180px;
    font-weight: var(--font-weight-bold);
}

.route-start,
.route-end {
    flex: 1;
    min-width: 120px;
}

.route-time {
    flex: 1;
    min-width: 120px;
    color: var(--text-secondary);
}

.toggle-details-btn {
    background: var(--palette-blue-84);
    border: none;
    border-radius: var(--radius-md);
    padding: 0.6rem 1.4rem;
    font-weight: var(--font-weight-semibold);
    color: var(--palette-gray-867);
    cursor: pointer;
    transition: var(--motion-background-200ms);
    white-space: nowrap;
}

.toggle-details-btn:hover {
    background: var(--palette-blue-139);
}

.route-details {
    padding: 1.5rem 2rem;
    background: var(--bs-tertiary-bg);
}

.route-summary {
    display: flex;
    gap: 2rem;
    margin-bottom: 1.5rem;
    align-items: flex-start;
}

.route-summary-col {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.route-summary-center {
    text-align: center;
}

.badge {
    padding: 0.4rem 0.8rem;
    border-radius: var(--radius-sm);
    font-size: var(--font-size-0-9rem);
    font-weight: var(--font-weight-semibold);
    text-align: center;
}

.badge-km {
    background: var(--bs-primary);
    color: var(--palette-white);
}

.route-address {
    font-size: var(--font-size-0-95rem);
    color: var(--text-secondary);
    line-height: var(--line-height-1-4);
}

.route-actions {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
}

.btn {
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: var(--radius-md);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: var(--motion-all-200ms);
    font-size: var(--font-size-0-95rem);
}

.btn-primary {
    background: var(--bs-primary);
    color: var(--palette-white);
}

.btn-primary:hover {
    background: var(--bs-primary-dark);
}

.btn-secondary {
    background: var(--bs-secondary);
    color: var(--bs-body-color);
}

.btn-secondary:hover {
    background: var(--bs-secondary-dark);
}

.btn-danger {
    background: var(--bs-danger);
    color: var(--palette-white);
}

.btn-danger:hover {
    background: var(--bs-danger-dark);
}

.route-notes {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.notes-section {
    background: var(--bs-body-bg);
    border-radius: var(--radius-md);
    padding: 1rem;
    border: 1px solid var(--bs-border-color);
}

.notes-section h4 {
    margin: 0 0 0.5rem;
    font-size: var(--font-size-1rem);
    font-weight: var(--font-weight-semibold);
    color: var(--bs-body-color);
}

.notes-section p {
    margin: 0;
    color: var(--text-secondary);
    line-height: 1.5;
    font-size: var(--font-size-0-95rem);
}

.fade-enter-active,
.fade-leave-active {
    transition: var(--motion-opacity-300ms);
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Responsive Styles */
@media (width <= 900px) {
    .route-header-row {
        font-size: var(--font-size-1rem);
        padding: 0.7rem;
        gap: 0.5rem;
    }

    .route-title {
        min-width: 120px;
        font-size: var(--font-size-0-98rem);
    }

    .route-start,
    .route-end,
    .route-time {
        min-width: 90px;
        font-size: var(--font-size-0-98rem);
    }
}

@media (width <= 600px) {
    .route-header-row {
        font-size: var(--font-size-0-95rem);
        padding: 0.5rem 0.3rem;
        gap: 0.3rem;
    }

    .route-title {
        min-width: 90px;
        font-size: var(--font-size-0-93rem);
    }

    .route-start,
    .route-end,
    .route-time {
        min-width: 70px;
        font-size: var(--font-size-0-93rem);
    }

    .toggle-details-btn {
        padding: 0.4rem 0.7rem;
        font-size: var(--font-size-0-95rem);
    }

    .route-details {
        padding: 1rem;
    }

    .route-summary {
        flex-direction: column;
        gap: 1rem;
    }

    .route-actions {
        flex-direction: column;
    }

    .btn {
        width: 100%;
        justify-content: center;
    }
}
</style>
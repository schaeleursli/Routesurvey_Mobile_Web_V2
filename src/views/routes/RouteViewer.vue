<template>
    <div class="route-viewer-redesign" v-if="checkFeatureAccess('free_surveys') && routeData">
        <SurveyLayout 
            :show-left="true" 
            :show-right="!!store.activePointId"
        >
            <!-- Map (Center) -->
            <template #map>
                <SurveyMap 
                    :routeGeometry="routeGeometry" 
                />
            </template>

            <!-- List (Left) -->
            <template #list>
                 <PointListPanel />
            </template>

            <!-- Details (Right) -->
            <template #details>
                <PointDetailDrawer v-if="store.activePointId" />
            </template>
        </SurveyLayout>

        <!-- Modals if needed -->
    </div>
    <div v-else-if="isLoading" class="loading-container">
        <div class="spinner-border text-primary" role="status"></div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useSurveyStore } from '@/stores/surveyStore';
import { useAuthStore } from '@/stores/auth';
import { useSubscription } from "@/composables/subscription/useSubscription";
import RoutesController from '@/controllers/routes/routes_controller';
import routeUtils from '@/utils/route_utils';

// Components
import SurveyLayout from '@/components/survey/SurveyLayout.vue';
import SurveyMap from '@/components/survey/SurveyMap.vue';
import PointListPanel from '@/components/survey/PointListPanel.vue';
import PointDetailDrawer from '@/components/survey/PointDetailDrawer.vue';

const { checkFeatureAccess } = useSubscription();

// Hooks
const route = useRoute();
const store = useSurveyStore();
const authStore = useAuthStore();

// State
const isLoading = ref(true);
const routeData = ref(null);
const routeGeometry = ref([]); // The polyline path
const initialItemsJSON = ref(''); // For dirty checking

// Computed

// Initialization
onMounted(async () => {
    const id = route.params.id;
    if (!id) return;

    // Set User Preferences in Store
    if (authStore.user?.imperial) {
        store.unitSystem = 'imperial';
    }

    try {
        isLoading.value = true;
        
        // Fetch Route
        const response = await RoutesController.getRoute(id);
        
        if (response && response.result) {
            routeData.value = response.data;
            // Support 'pointsData' (normalized), 'route_points' (legacy/spec), and 'points' (user edit)
            const rawPoints = response.data.pointsData || response.data.route_points || response.data.points;
            // Ensure allPoints is always an array
            const allPoints = Array.isArray(rawPoints) ? rawPoints : [];
            
            // Separate Geometry and Items
            routeGeometry.value = allPoints.filter(p => p.type === 'route_point');
            allPoints.filter(p => p.type !== 'route_point');
            
            // Calculate Distances (using route utils)
            const calculatedPoints = routeUtils.calculateRoutePointsDistances(allPoints);
            const calculatedItems = calculatedPoints.filter(p => p.type !== 'route_point');
            const calculatedGeometry = calculatedPoints.filter(p => p.type === 'route_point');

            // FIX: Use setPoints instead of setItems
            store.setPoints(calculatedItems);
            routeGeometry.value = calculatedGeometry;
            
            // Checkpoint for dirty state
            // FIX: Use store.points instead of store.items
            initialItemsJSON.value = JSON.stringify(store.points);
        }
    } catch (e) {
        console.error("Failed to load survey", e);
    } finally {
        isLoading.value = false;
    }
});

// Save Functionality

onUnmounted(() => {
    // Clear store or reset?
    store.setPoints([]);
    store.setActivePoint(null);
});
</script>

<style scoped>
.route-viewer-redesign {
    height: 100%; /* Fill available space in MainLayout content area */
    width: 100%;
    overflow: hidden;
}

.loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
}

.survey-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
}

.header-main {
    display: flex;
    flex-direction: column;
}

.route-title {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-primary);
}

.header-meta {
    font-size: 0.8rem;
    color: var(--text-secondary);
    display: flex;
    gap: 0.5rem;
}
</style>
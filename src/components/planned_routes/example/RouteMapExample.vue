<template>
    <div class="route-map-example">
        <h2>Route Map Example</h2>

        <!-- Using the refactored component -->
        <div class="map-section">
            <h3>Full Component</h3>
            <PlannedRouteMapRefactored v-model="routeData" height="400px" />
        </div>

        <!-- Using individual composables -->
        <div class="controls-section">
            <h3>Custom Controls</h3>
            <div class="control-buttons">
                <button @click="setMapStyle('osm')" :class="{ active: mapStyle === 'osm' }">
                    OpenStreetMap
                </button>
                <button @click="setMapStyle('satellite')" :class="{ active: mapStyle === 'satellite' }">
                    Satellite
                </button>
                <button @click="clearRoute">
                    Clear Route
                </button>
                <button @click="addSampleRoute">
                    Add Sample Route
                </button>
            </div>

            <div class="route-info" v-if="routeInfo">
                <p><strong>Distance:</strong> {{ formatDistance(routeInfo.distance) }}</p>
                <p><strong>Time:</strong> {{ formatTime(routeInfo.duration) }}</p>
                <p><strong>Waypoints:</strong> {{ waypoints.length }}</p>
            </div>
        </div>

        <!-- Search example -->
        <div class="search-section">
            <h3>Custom Search</h3>
            <div class="search-container">
                <input v-model="searchQuery" @input="handleSearchInput" @keyup.enter="searchLocation"
                    placeholder="Search for a location..." class="search-input" />
                <button @click="searchLocation" :disabled="searching">
                    {{ searching ? 'Searching...' : 'Search' }}
                </button>
            </div>

            <div class="search-results" v-if="searchResults.length > 0 && showResults">
                <div v-for="result in searchResults" :key="result.place_id" @click="selectSearchResult(result)"
                    class="search-result">
                    <div class="result-name">{{ result.display_name }}</div>
                    <div class="result-type">{{ result.type }}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import PlannedRouteMapRefactored from '../PlannedRouteMapRefactored.vue';

// Import composables
import {
    useMapState,
    useRouteState,
    useSearchState
} from '../composables';

// Import utilities
import { formatDistance, formatTime } from '../utils';

// Initialize composables
const {
    mapStyle,
    setMapStyle
} = useMapState();

const {
    startPoint,
    endPoint,
    waypoints,
    routeInfo,
    clearRoute
} = useRouteState();

const {
    searchQuery,
    searchResults,
    showResults,
    searching,
    searchLocation,
    handleSearchInput,
    selectSearchResult: selectSearchResultBase
} = useSearchState();

// Route data for the full component
const routeData = ref({
    startPoint: null,
    endPoint: null,
    waypoints: [],
    routePath: [],
    routeInfo: null
});

// Sample route data
const addSampleRoute = () => {
    routeData.value = {
        startPoint: {
            lat: 30.0444,
            lng: 31.2357,
            address: {
                display_name: 'Cairo, Egypt'
            }
        },
        endPoint: {
            lat: 30.0330,
            lng: 31.2334,
            address: {
                display_name: 'Giza, Egypt'
            }
        },
        waypoints: [
            {
                lat: 30.0280,
                lng: 31.2300,
                address: {
                    display_name: 'Sample Waypoint'
                }
            }
        ],
        routePath: [],
        routeInfo: null
    };
};

// Custom search result handler
const selectSearchResult = (result) => {
    const resultData = selectSearchResultBase(result);
    console.log('Selected location:', resultData);

    // You can add custom logic here, like automatically setting as start/end point
    if (!startPoint.value) {
        startPoint.value = {
            lat: resultData.lat,
            lng: resultData.lng,
            address: resultData.addressInfo
        };
    } else if (!endPoint.value) {
        endPoint.value = {
            lat: resultData.lat,
            lng: resultData.lng,
            address: resultData.addressInfo
        };
    }
};
</script>

<style scoped>
.route-map-example {
    padding: var(--spacing-20px);
    max-width: 1200px;
    margin: 0 auto;
}

.map-section {
    margin-bottom: var(--spacing-30px);
}

.controls-section {
    margin-bottom: var(--spacing-30px);
    padding: var(--spacing-20px);
    border: 1px solid var(--palette-gray-133);
    border-radius: var(--radius-md);
}

.control-buttons {
    display: flex;
    gap: 10px;
    margin-bottom: var(--spacing-20px);
    flex-wrap: wrap;
}

.control-buttons button {
    padding: var(--spacing-xs) var(--spacing-md);
    border: 1px solid var(--palette-gray-200);
    border-radius: var(--radius-4px);
    background: var(--palette-white);
    cursor: pointer;
    transition: var(--motion-all-200ms);
}

.search-container button {
    padding: var(--spacing-xs) var(--spacing-md);
    background: var(--accent);
    color: var(--palette-white);
    border: none;
    border-radius: var(--radius-4px);
    cursor: pointer;
}

.control-buttons button:hover {
    background: var(--palette-gray-59);
}

.control-buttons button.active {
    background: var(--accent);
    color: var(--palette-white);
    border-color: var(--accent);
}

.route-info {
    background: var(--palette-slate-24);
    padding: var(--spacing-15px);
    border-radius: var(--radius-4px);
}

.route-info p {
    margin: var(--spacing-5px) 0;
}

.search-section {
    margin-bottom: var(--spacing-30px);
    padding: var(--spacing-20px);
    border: 1px solid var(--palette-gray-133);
    border-radius: var(--radius-md);
}

.search-container {
    display: flex;
    gap: 10px;
    margin-bottom: var(--spacing-15px);
}

.search-input {
    flex: 1;
    padding: var(--spacing-xs) var(--spacing-sm);
    border: 1px solid var(--palette-gray-200);
    border-radius: var(--radius-4px);
    font-size: var(--font-size-base);
}

.search-container button:disabled {
    background: var(--palette-gray-200);
    cursor: not-allowed;
}

.search-results {
    max-height: 200px;
    overflow-y: auto;
    border: 1px solid var(--palette-gray-133);
    border-radius: var(--radius-4px);
}

.search-result {
    padding: var(--spacing-10px);
    border-bottom: 1px solid var(--palette-gray-67);
    cursor: pointer;
    transition: var(--motion-background-200ms);
}

.search-result:hover {
    background: var(--palette-slate-24);
}

.search-result:last-child {
    border-bottom: none;
}

.result-name {
    font-weight: var(--font-weight-medium);
    margin-bottom: var(--spacing-2px);
}

.result-type {
    font-size: var(--font-size-xs);
    color: var(--palette-gray-600);
}

h2,
h3 {
    color: var(--palette-gray-800);
    margin-bottom: var(--spacing-15px);
}
</style>
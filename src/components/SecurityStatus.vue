<template>
    <div v-if="true" class="security-status" :class="{ 'minimized': isMinimized }">
        <div class="security-status-header">
            <h6 v-if="!isMinimized">Security Status</h6>
            <div v-if="isMinimized" class="minimized-indicator">
                <span class="status-dot" :class="getOverallStatusClass()"></span>
                <span class="minimized-text">Security</span>
            </div>
            <div class="header-actions">
                <button v-if="!isMinimized" @click="toggleDetails" class="btn btn-sm btn-outline-secondary">
                    {{ showDetails ? 'Hide' : 'Show' }} Details
                </button>
                <button @click="toggleMinimize" class="btn btn-sm btn-outline-secondary minimize-btn">
                    {{ isMinimized ? '🔽' : '🔼' }}
                </button>
            </div>
        </div>

        <div v-if="showDetails && !isMinimized" class="security-status-details">
            <div class="status-item">
                <span class="status-label">CSRF Protection:</span>
                <span :class="['status-value', isCsrfAvailable ? 'status-success' : 'status-error']">
                    {{ isCsrfAvailable ? 'Active' : 'Inactive' }}
                </span>
            </div>

            <div class="status-item">
                <span class="status-label">Authentication:</span>
                <span :class="['status-value', isAuthenticated ? 'status-success' : 'status-warning']">
                    {{ isAuthenticated ? 'Authenticated' : 'Not Authenticated' }}
                </span>
            </div>

            <div v-if="csrfError" class="status-item">
                <span class="status-label">CSRF Error:</span>
                <span class="status-value status-error">{{ csrfError }}</span>
            </div>

            <div class="status-actions">
                <button @click="handleRefreshCsrfToken" class="btn btn-sm btn-primary" :disabled="isRefreshing">
                    {{ isRefreshing ? 'Refreshing...' : 'Refresh CSRF Token' }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useCsrf } from '@/composables/useCsrf';
import Cookies from 'js-cookie';

// Props
defineProps({
    showSecurityStatus: {
        type: Boolean,
        default: false
    }
});

// Composables
const {
    isCsrfAvailable,
    csrfError,
    refreshCsrfToken,
    checkCsrfAvailability
} = useCsrf();

// Local state
const showDetails = ref(false);
const isRefreshing = ref(false);
const isMinimized = ref(false);

// Computed
const isAuthenticated = computed(() => {
    return !!Cookies.get('l_t');
});

// Development mode check

// Methods
const toggleDetails = () => {
    showDetails.value = !showDetails.value;
};

const toggleMinimize = () => {
    isMinimized.value = !isMinimized.value;
    // Auto-hide details when minimizing
    if (isMinimized.value) {
        showDetails.value = false;
    }
};

const getOverallStatusClass = () => {
    if (!isCsrfAvailable) return 'status-error';
    if (!isAuthenticated.value) return 'status-warning';
    return 'status-success';
};

const handleRefreshCsrfToken = async () => {
    isRefreshing.value = true;
    try {
        await refreshCsrfToken();
    } catch (error) {
        console.error('Failed to refresh CSRF token:', error);
    } finally {
        isRefreshing.value = false;
    }
};

// Watch for CSRF availability changes
const checkAvailability = () => {
    checkCsrfAvailability();
};

onMounted(() => {
    // Check availability every 30 seconds
    setInterval(checkAvailability, 30000);
});
</script>

<style scoped>
.security-status {
    position: fixed;
    bottom: 80px;
    right: 20px;
    background: var(--palette-slate-855-a95);
    color: var(--palette-slate-75);
    padding: var(--spacing-15px);
    border-radius: var(--radius-lg);
    font-size: var(--font-size-xs);
    z-index: var(--layer-9999);
    max-width: 300px;
    backdrop-filter: blur(10px);
    border: 1px solid var(--palette-white-a10);
    box-shadow: var(--shadow-offset-0-8-32) var(--palette-black-a30);
    transition: var(--motion-all-300ms);
}

.security-status.minimized {
    max-width: 120px;
    padding: var(--spacing-10px);
}

.security-status:hover {
    background: var(--palette-slate-855-a98);
    box-shadow: var(--shadow-offset-0-12-40) var(--palette-black-a40);
    transform: translateY(-2px);
}

.security-status-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-sm);
}

.security-status.minimized .security-status-header {
    margin-bottom: 0;
}

.security-status-header h6 {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--palette-white);
    letter-spacing: var(--letter-spacing-0-5px);
}

.header-actions {
    display: flex;
    gap: 8px;
    align-items: center;
}

.minimize-btn {
    padding: var(--spacing-2xs) var(--spacing-xs);
    font-size: var(--font-size-10px);
    min-width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.minimized-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
}

.status-dot {
    width: 8px;
    height: 8px;
    border-radius: var(--radius-50pct);
    display: inline-block;
}

.status-dot.status-success {
    background-color: var(--success);
    box-shadow: var(--shadow-offset-0-0-6) var(--palette-emerald-594-a60);
}

.status-dot.status-warning {
    background-color: var(--warning);
    box-shadow: var(--shadow-offset-0-0-6) var(--palette-amber-486-a60);
}

.status-dot.status-error {
    background-color: var(--error);
    box-shadow: var(--shadow-offset-0-0-6) var(--palette-red-465-s70-a60);
}

.minimized-text {
    font-size: var(--font-size-11px);
    font-weight: var(--font-weight-medium);
    color: var(--palette-slate-75);
}

.security-status-details {
    border-top: 1px solid var(--palette-white-a10);
    padding-top: var(--spacing-sm);
}

.status-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-xs);
    padding: var(--spacing-2xs) 0;
}

.status-label {
    font-weight: var(--font-weight-medium);
    color: var(--palette-slate-290);
    font-size: var(--font-size-11px);
}

.status-value {
    font-weight: var(--font-weight-semibold);
    font-size: var(--font-size-11px);
}

.status-success {
    color: var(--success);
    font-weight: var(--font-weight-semibold);
}

.status-warning {
    color: var(--warning);
    font-weight: var(--font-weight-semibold);
}

.status-error {
    color: var(--error);
    font-weight: var(--font-weight-semibold);
}

.status-actions {
    margin-top: var(--spacing-10px);
    padding-top: var(--spacing-10px);
    border-top: 1px solid var(--palette-white-a10);
}

.btn {
    font-size: var(--font-size-11px);
    padding: var(--spacing-6px) var(--spacing-sm);
    border-radius: var(--radius-sm);
    transition: var(--motion-all-200ms);
}

.btn-primary {
    background: linear-gradient(135deg, var(--accent), var(--palette-blue-649));
    border: none;
    color: var(--palette-white);
}

.btn-primary:hover {
    background: linear-gradient(135deg, var(--palette-blue-649), var(--palette-blue-739));
    transform: translateY(-1px);
}

.btn-outline-secondary {
    background: transparent;
    border: 1px solid var(--palette-white-a30);
    color: var(--palette-slate-75);
}

.btn-outline-secondary:hover {
    background: var(--palette-white-a10);
    border-color: var(--palette-white-a50);
}

@media (width <= 768px) {
    .security-status {
        bottom: 10px;
        right: 10px;
        left: 10px;
        max-width: none;
    }

    .security-status.minimized {
        max-width: 100px;
        left: auto;
    }
}
</style>
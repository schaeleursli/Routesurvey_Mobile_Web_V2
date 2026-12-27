import { fastApiFetch } from '@/utils/fastApiClient';
import { ref, onUnmounted } from 'vue';

/**
 * Composable for Real-time Sync Detection
 * 
 * Polls engineering status to detect when linked calc jobs are updated
 * and permits are out of sync.
 */
export function useSyncDetection(caseId, options = {}) {
    const intervalMs = options.intervalMs || 30000; // 30 seconds default
    const enabled = options.enabled !== false; // Default to enabled

    const isOutOfSync = ref(false);
    const lastCheckTime = ref(null);
    const isPolling = ref(false);
    const error = ref(null);
    const syncStatus = ref(null);

    let pollInterval = null;
    let pending;

    /**
     * Check current sync status
     */
    const checkSyncStatus = async () => {
        if (!caseId) return null;

        pending?.abort();
        const request = new AbortController();
        pending = request;
        try {
            const response = await fastApiFetch(`/api/v1/permit-cases/${caseId}/engineering-status`, {
                signal: request.signal
            });

            if (!response.ok) {
                throw new Error('Failed to check sync status');
            }

            const status = await response.json();
            if (request.signal.aborted) return null;
            if (typeof status?.is_linked !== 'boolean') throw new Error('Invalid engineering status');
            syncStatus.value = status;
            isOutOfSync.value = status.is_out_of_sync || false;
            lastCheckTime.value = new Date();
            error.value = null;

            return status;
        } catch (err) {
            if (!request.signal.aborted) {
                syncStatus.value = null;
                error.value = err.message;
            }
            return null;
        } finally {
            if (pending === request) pending = null;
        }
    };

    // The workspace obtains the initial status before enabling export.
    const startPolling = () => {
        if (!enabled || isPolling.value) return;
        isPolling.value = true;
        pollInterval = setInterval(() => {
            if (!pending) checkSyncStatus();
        }, intervalMs);
    };

    /**
     * Stop polling
     */
    const stopPolling = () => {
        pending?.abort();
        if (pollInterval) {
            clearInterval(pollInterval);
            pollInterval = null;
        }
        isPolling.value = false;
    };

    /**
     * Reset detection state
     */
    const reset = () => {
        stopPolling();
        isOutOfSync.value = false;
        lastCheckTime.value = null;
        syncStatus.value = null;
        error.value = null;
    };

    // Auto-cleanup on unmount
    onUnmounted(() => {
        stopPolling();
    });

    return {
        // State
        isOutOfSync,
        lastCheckTime,
        isPolling,
        error,
        syncStatus,

        // Methods
        startPolling,
        stopPolling,
        checkSyncStatus,
        reset
    };
}

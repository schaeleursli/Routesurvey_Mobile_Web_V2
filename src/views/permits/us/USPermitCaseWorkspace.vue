<template>
    <div class="us-permit-workspace" data-testid="permits-workspace">
        <div class="workspace-header">
            <div class="header-left">
                <button class="btn-back" @click="$router.back()">
                    <i class="bi bi-arrow-left"></i>
                </button>
                <div class="header-info">
                    <h1 data-testid="permits-case-title">{{ caseData?.title || 'Loading...' }}</h1>
                    <div class="header-meta" v-if="caseData">
                        <span class="meta-item">
                            <i class="bi bi-geo-alt"></i>
                            {{ states.join(', ') || 'No states' }}
                        </span>
                        <span class="meta-item">
                            <i class="bi bi-calendar"></i>
                            {{ formatDate(caseData.updated_at) }}
                        </span>
                    </div>
                    <!-- Phase 2.0: Engineering Integration Badge -->
                    <div v-if="engineeringStatus?.is_linked" class="engineering-badge">
                        <i class="bi bi-cpu"></i>
                        <span>Engineering Linked</span>
                    </div>
                </div>
            </div>
            <div class="header-actions">
                <span v-if="saveError" role="alert">{{ saveError }}</span>
                <span v-else-if="saving" role="status">Saving…</span>
                <!-- Phase 2.0: Link Engineering Action -->
                <button
                    v-if="engineeringStatus?.is_linked === false && caseData"
                    class="btn btn-outline"
                    @click="handleLinkEngineering"
                    title="Link transport engineering calculation"
                >
                    <i class="bi bi-link-45deg"></i>
                    Link Engineering
                </button>
                <ReadinessScoreWidget
                    v-if="caseData"
                    data-testid="permits-readiness-score"
                    :score="caseData.readiness_score"
                    :rollup="caseData.rollup_json"
                />
                <div class="status-badge" data-testid="permits-status-badge" :class="`status-${caseData?.status || 'draft'}`">
                    {{ (caseData?.status || 'draft').toUpperCase() }}
                </div>
                <button
                    data-testid="permits-export-btn"
                    class="btn btn-primary"
                    :disabled="isExportDisabled"
                    @click="handleExport"
                    :title="exportTooltip"
                >
                    <i class="bi bi-download"></i>
                    {{ exporting ? 'Preparing ZIP…' : 'Export Bundle' }}
                </button>
            </div>
        </div>

        <div v-if="statusError && caseData" role="alert">
            Engineering status is unavailable. Export is disabled until the status can be verified.
            <button type="button" class="btn btn-outline" @click="refreshEngineeringStatus">Retry status</button>
        </div>
        <div v-if="exportError" role="alert">{{ exportError }}</div>
        <details v-if="canExport(caseData) && !saving">
            <summary>Supporting files for review ZIP (optional)</summary>
            <p>Only selected files are included. Evidence checkboxes record declarations. Nothing is uploaded or submitted.</p>
            <label>Local files (50 MiB total) <input type="file" multiple :disabled="exporting" @change="supportingFiles = Array.from($event.target.files)" /></label>
        </details>
        <div class="workspace-body">
            <!-- Left: Block List (simplified for Phase 1) -->
            <aside class="block-list-panel">
                <h3>Document Sections</h3>
                <div class="block-list" data-testid="permits-block-list">
                    <div
                        v-for="block in blocks"
                        :key="block.id"
                        :data-testid="`permits-block-item-${block.id}`"
                        class="block-list-item"
                        :draggable="!block.required"
                        @dragstart="dragged = block.id"
                        @dragover.prevent
                        @drop="moveSection(block)"
                        @dragend="dragged = null"
                        :class="{
                            active: selectedBlockId === block.id,
                            required: block.required,
                            'not-implemented': !isBlockImplemented(block.type)
                        }"
                        @click="handleBlockSelect(block)"
                    >
                        <div class="block-title">
                            <i v-if="block.required" class="bi bi-lock-fill lock-icon"></i>
                            {{ block.title }}
                        </div>
                        <span v-if="!isBlockImplemented(block.type)" class="not-impl-badge">
                            WIP
                        </span>
                    </div>
                </div>
            </aside>

            <!-- Center: Block Editor -->
            <main class="block-editor-panel">
                <div v-if="loading" class="loading-state">
                    <div class="spinner-border"></div>
                    <p>Loading permit case...</p>
                </div>

                <div v-else-if="error" class="error-state">
                    <i class="bi bi-exclamation-triangle"></i>
                    <p>{{ error }}</p>
                    <button class="btn btn-secondary" @click="loadCase">Retry</button>
                </div>

                <div v-else-if="caseData" class="block-editor" data-testid="permits-block-editor">
                    <!-- Render selected block -->
                    <component
                        :is="selectedBlockComponent"
                        v-if="selectedBlockComponent"
                        :payload="caseData.payload_json"
                        :title="caseData.title"
                        :rollup="caseData.rollup_json"
                        :case-id="caseData.id"
                        @update="handlePayloadUpdate"
                        @update-title="handleTitleUpdate"
                        @sync="handleEngineeringSync"
                    />
                </div>
            </main>

            <!-- Right: Requirements Panel -->
            <aside class="requirements-sidebar" data-testid="permits-requirements-panel">
                <!-- Authority Cards -->
                <div v-if="authorityCards.length > 0" class="authority-cards-section">
                    <h3>Jurisdictions</h3>
                    <div class="authority-cards-grid">
                        <AuthorityCard
                            v-for="card in authorityCards"
                            :key="card.authority.jurisdiction"
                            :authority="card.authority"
                            :decision="card.decision"
                            :conflicts="caseData.rollup_json?.conflicts || []"
                        />
                    </div>
                </div>

                <!-- Next Actions -->
                <NextActionsPanel
                    v-if="caseData"
                    :rollup="caseData.rollup_json"
                    @action-click="handleActionClick"
                />

                <!-- Requirements Panel -->
                <RequirementsPanel
                    v-if="caseData"
                    :rollup="caseData.rollup_json"
                    @item-click="handleItemClick"
                />
            </aside>
        </div>

        <!-- Link Engineering Modal -->
        <LinkEngineeringModal
            v-if="showLinkModal"
            :project-id="caseData?.project_id"
            @close="showLinkModal = false"
            @link="handleLinkConfirm"
        />

        <!-- Sync Notification Toast -->
        <SyncNotificationToast
            :visible="showSyncNotification"
            title="Engineering Data Updated"
            message="The linked calculation has new data. Sync to get the latest."
            type="warning"
            @sync="handleSyncFromNotification"
            @view-changes="showDiffViewer = true"
            @dismiss="showSyncNotification = false"
        />

        <!-- Phase 2.3: Engineering Diff Viewer -->
        <EngineeringDiffViewer
            v-if="showDiffViewer && engineeringStatus"
            :case-id="caseId"
            :current-data="caseData?.payload_json"
            :calc-job-id="engineeringStatus.engineering_job_id"
            @close="showDiffViewer = false"
            @sync="handleDiffSync"
        />
    </div>
</template>

<script setup>
import { fastApiFetch } from '@/utils/fastApiClient';
import { ref, computed, nextTick, onMounted, onBeforeUnmount, watch } from 'vue';
import { canExport, buildReviewBundle } from '@/features/permits/us/reviewBundle';
import { useRoute } from 'vue-router';
import { debounce } from 'lodash-es';
import RequirementsPanel from '@/components/permits/RequirementsPanel.vue';
import AuthorityCard from '@/components/permits/AuthorityCard.vue';
import NextActionsPanel from '@/components/permits/NextActionsPanel.vue';
import ReadinessScoreWidget from '@/components/permits/ReadinessScoreWidget.vue';
import LinkEngineeringModal from '@/components/permits/LinkEngineeringModal.vue';
import SyncNotificationToast from '@/components/permits/SyncNotificationToast.vue';
import EngineeringDiffViewer from '@/components/permits/EngineeringDiffViewer.vue';
import { getBlockComponent, isBlockImplemented } from '@/components/permits/blocks/blockRegistry';
import { useEngineeringIntegration } from '@/composables/useEngineeringIntegration';
import { useSyncDetection } from '@/composables/useSyncDetection';
import template from '@/features/permits/us/templates/us_permit_template_v1.json';

const route = useRoute();
const caseId = route.params.caseId;
const storageKey = `permit-section:${caseId}`;
const saving = ref(false);
const saveError = ref('');
const dragged = ref(null);
let highlightTimer;

// State
const loading = ref(true);
const error = ref(null);
const caseData = ref(null);
const selectedBlockId = ref(sessionStorage.getItem(storageKey) || 'vehicle_load');

// Phase 2.0: Engineering Integration
const showLinkModal = ref(false);
const showSyncNotification = ref(false);
const showDiffViewer = ref(false); // Phase 2.3
const { linkEngineering, syncEngineering } = useEngineeringIntegration();

// Real-time Sync Detection
const {
    isOutOfSync, syncStatus: engineeringStatus, error: statusError, checkSyncStatus, startPolling, stopPolling
} = useSyncDetection(caseId, {
    intervalMs: 30000 // 30 seconds
});

// Load template blocks
const blocks = ref([...template.blocks]);

// Computed
const states = computed(() => {
    return caseData.value?.payload_json?.route?.statesInRoute || [];
});

const exporting = ref(false);
const exportError = ref('');
const supportingFiles = ref([]);
const isExportDisabled = computed(() => exporting.value || saving.value || Boolean(saveError.value)
    || loading.value || !engineeringStatus.value || isOutOfSync.value || !canExport(caseData.value));
const exportTooltip = computed(() => isExportDisabled.value
    ? 'Save a READY case and resolve outstanding issues before exporting'
    : 'Download the saved application and validation for review');

const selectedBlockComponent = computed(() => {
    const selectedBlock = blocks.value.find(b => b.id === selectedBlockId.value);
    if (!selectedBlock) return null;
    
    return getBlockComponent(selectedBlock.type);
});

const authorityCards = computed(() => {
    const decisions = caseData.value?.rollup_json?.decisions || [];
    
    return decisions.map(decision => ({
        authority: {
            jurisdiction: decision.jurisdiction?.code || decision.jurisdiction,
            name: decision.jurisdictionName || decision.jurisdiction?.name || decision.jurisdiction,
            authorityLabel: decision.authorityLabel || 'DOT'
        },
        decision
    }));
});

// Methods
const refreshEngineeringStatus = async () => {
    const status = await checkSyncStatus();
    if (disposed || !status) return;
    if (status.is_linked) startPolling();
    else stopPolling();
};

const loadCase = async () => {
    loading.value = true;
    error.value = null;
    
    try {
        const response = await fastApiFetch(`/api/v1/permit-cases/${caseId}`);
        
        if (!response.ok) {
            throw new Error('Failed to load permit case');
        }
        
        const saved = await response.json();
        if (saved.id !== caseId || saved.project_id !== route.params.projectId) {
            throw new Error('The permit does not match this project.');
        }
        if (disposed) return;
        await refreshEngineeringStatus();
        if (!disposed) caseData.value = saved;
    } catch (err) {
        error.value = err.message;
    } finally {
        loading.value = false;
    }
};

// Serialize edits so an older PATCH cannot replace a newer local change.
let revision = 0;
let pending = Promise.resolve();
const debouncedUpdate = debounce(() => {
    const version = revision;
    const body = JSON.stringify({ title: caseData.value.title, payload_json: caseData.value.payload_json });
    pending = pending.then(async () => {
        try {
            const response = await fastApiFetch(`/api/v1/permit-cases/${caseId}`, {
                method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body
            });
            if (!response.ok) throw new Error('Failed to save permit changes');
            const updated = await response.json();
            if (version === revision) caseData.value = updated;
        } catch {
            if (version === revision) saveError.value = 'Changes could not be saved. Edit again to retry.';
        } finally {
            if (version === revision) saving.value = false;
        }
    });
}, 400);
const handlePayloadUpdate = payload => {
    exportError.value = '';
    supportingFiles.value = [];
    caseData.value.payload_json = payload;
    revision++;
    saving.value = true;
    saveError.value = '';
    debouncedUpdate();
};
const handleTitleUpdate = title => {
    caseData.value.title = title;
    handlePayloadUpdate(caseData.value.payload_json);
};
let disposed = false;
onBeforeUnmount(() => {
    disposed = true;
    debouncedUpdate.flush();
    clearTimeout(highlightTimer);
});

const handleExport = async () => {
    if (isExportDisabled.value) return;
    const version = revision;
    exporting.value = true;
    exportError.value = '';
    try {
        const response = await fastApiFetch(`/api/v1/permit-cases/${caseId}`, { cache: 'no-store' });
        if (!response.ok) throw new Error('Unable to verify the saved case. Retry the export.');
        const saved = await response.json();
        if (saved.id !== caseId || saved.project_id !== route.params.projectId
            || saved.updated_at !== caseData.value.updated_at || !canExport(saved)) {
            throw new Error('The saved case changed or is no longer ready. Reload before exporting.');
        }
        const zip = await buildReviewBundle(saved, supportingFiles.value);
        if (version !== revision || !engineeringStatus.value || isOutOfSync.value || disposed) {
            throw new Error('Case edited during export. Review the saved case and try again.');
        }
        const link = document.createElement('a');
        link.download = 'permit-' + caseId.replace(/[^a-zA-Z0-9_-]/g, '_') + '.zip';
        link.href = URL.createObjectURL(zip);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch (err) {
        exportError.value = err.message;
    } finally {
        exporting.value = false;
    }
};

const moveSection = target => {
    const from = blocks.value.findIndex(block => block.id === dragged.value);
    const to = blocks.value.indexOf(target);
    if (target.required || from < 0 || blocks.value[from].required || to < 0) return;
    blocks.value.splice(to, 0, blocks.value.splice(from, 1)[0]);
};
const handleItemClick = async item => {
    const path = item.path === 'compliance.preparedBy' ? 'compliance.preparedBy.name' : item.path || '';
    const section = { attachments: 'evidence_annex', compliance: 'permit_summary', transport: 'vehicle_load' }[path.split('.')[0]];
    if (!section) return;
    handleBlockSelect({ id: section, type: section });
    await nextTick();
    const field = document.getElementById(path);
    if (!field) return;
    document.querySelector('.permit-highlight')?.classList.remove('permit-highlight');
    field.scrollIntoView({ block: 'center' });
    field.focus();
    field.classList.add('permit-highlight');
    clearTimeout(highlightTimer);
    highlightTimer = setTimeout(() => field.classList.remove('permit-highlight'), 2000);
};

const handleActionClick = (action) => {
    if (action.type === 'missing_field' || action.type === 'missing_attachment') {
        handleItemClick(action.context);
    }
};

const handleBlockSelect = (block) => {
    if (!isBlockImplemented(block.type)) {
        console.log('Block not yet implemented:', block.type);
        return;
    }
    selectedBlockId.value = block.id;
    sessionStorage.setItem(storageKey, block.id);
};

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString();
};

// Phase 2.0: Handle engineering data sync
const handleEngineeringSync = async () => {
    try {
        const result = await syncEngineering(caseId);
        // Reload case to reflect synced data
        await loadCase();
        console.log('Engineering sync complete:', result);
    } catch (err) {
        console.error('Engineering sync failed:', err);
    }
};

// Phase 2.0: Handle link engineering action
const handleLinkEngineering = () => {
    showLinkModal.value = true;
};

const handleLinkConfirm = async (calcJobId) => {
    showLinkModal.value = false;
    
    try {
        await linkEngineering(caseId, calcJobId);
        
        // Reload case and status
        await loadCase();
        console.log('Engineering calculation linked successfully');
    } catch (err) {
        console.error('Link engineering failed:', err);
    }
};

// Phase 2.0: Handle sync from notification
const handleSyncFromNotification = async () => {
    showSyncNotification.value = false;
    await handleEngineeringSync();
};

// Phase 2.3: Handle selective sync from diff viewer
const handleDiffSync = async ({ fields, updates }) => {
    try {
        // PATCH the case with selective updates
        const response = await fastApiFetch(`/api/v1/permit-cases/${caseId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                payload_json: updates
            })
        });

        if (!response.ok) {
            throw new Error('Failed to sync selected fields');
        }

        // Reload case and hide diff viewer
        await loadCase();
        showDiffViewer.value = false;
        showSyncNotification.value = false;
        
        console.log(`Synced ${fields.length} field(s) successfully`);
    } catch (err) {
        console.error('Diff sync failed:', err);
    }
};

// Lifecycle
onMounted(loadCase);

// Watch for out-of-sync state changes
watch(isOutOfSync, (newVal, oldVal) => {
    if (newVal && !oldVal) {
        // Just became out of sync - show notification
        showSyncNotification.value = true;
    }
});
</script>

<style scoped>
:deep(.permit-highlight) {
    outline: 3px solid var(--text-primary);
    outline-offset: 3px;
}

.us-permit-workspace {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: var(--bg-base);
}

.workspace-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-md) var(--spacing-lg);
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border);
}

.header-left {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
}

.btn-back {
    background: none;
    border: none;
    font-size: var(--font-size-2xl);
    color: var(--text-secondary);
    cursor: pointer;
    padding: var(--spacing-xs);
    border-radius: var(--radius-4px);
    transition: var(--motion-all-200ms);
}

.btn-back:hover {
    background: var(--bg-elevated);
    color: var(--text-primary);
}

.header-info h1 {
    margin: 0;
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
}

.header-meta {
    display: flex;
    gap: var(--spacing-md);
    margin-top: var(--spacing-xs);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
}

/* Phase 2.0: Engineering Integration Badge */
.engineering-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: var(--spacing-xs);
    padding: var(--spacing-2xs) var(--spacing-10px);
    background: var(--info-bg);
    color: var(--info);
    border-radius: var(--radius-lg);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
}

.engineering-badge i {
    font-size: var(--font-size-base);
}

.meta-item {
    display: flex;
    align-items: center;
    gap: 4px;
}

.header-actions {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
}

.status-badge {
    padding: var(--spacing-6px) var(--spacing-md);
    border-radius: var(--radius-xl);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-bold);
}

.status-badge.status-draft {
    background: var(--secondary-bg);
    color: var(--text-secondary);
}

.status-badge.status-blocked {
    background: var(--danger-bg);
    color: var(--danger);
}

.status-badge.status-ready {
    background: var(--success-bg);
    color: var(--success);
}

.workspace-body {
    display: flex;
    flex: 1;
    overflow: hidden;
}

.block-list-panel {
    width: 250px;
    background: var(--bg-surface);
    border-right: 1px solid var(--border);
    padding: var(--spacing-md);
    overflow-y: auto;
}

.block-list-panel h3 {
    margin: 0 0 var(--spacing-md) 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    text-transform: uppercase;
    letter-spacing: var(--letter-spacing-0-5px);
}

.block-list-item {
    padding: var(--spacing-sm) var(--spacing-md);
    margin-bottom: var(--spacing-xs);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: var(--motion-all-200ms);
    border: 1px solid transparent;
}

.block-list-item:hover {
    background: var(--bg-elevated);
}

.block-list-item.active {
    background: var(--accent-bg);
    border-color: var(--accent);
}

.block-list-item.required {
    border-left: 3px solid var(--accent);
}

.block-list-item.not-implemented {
    opacity: 0.6;
    cursor: not-allowed;
}

.not-impl-badge {
    font-size: var(--font-size-9px);
    padding: var(--spacing-2px) var(--spacing-6px);
    background: var(--secondary-bg);
    color: var(--text-secondary);
    border-radius: var(--radius-4px);
    font-weight: var(--font-weight-bold);
}

.block-title {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
    color: var(--text-primary);
}

.lock-icon {
    font-size: var(--font-size-10px);
    color: var(--text-tertiary);
}

.block-editor-panel {
    flex: 1;
    background: var(--bg-base);
    overflow-y: auto;
    padding: var(--spacing-lg);
}

.requirements-sidebar {
    width: 380px;
    background: var(--bg-base);
    border-left: 1px solid var(--border);
    overflow-y: auto;
    padding: var(--spacing-md);
}

.authority-cards-section {
    margin-bottom: var(--spacing-lg);
}

.authority-cards-section h3 {
    margin: 0 0 var(--spacing-sm) 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    text-transform: uppercase;
    letter-spacing: var(--letter-spacing-0-5px);
}

.authority-cards-grid {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
}

.loading-state,
.error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: var(--spacing-md);
}

.spinner-border {
    width: 3rem;
    height: 3rem;
    border: 0.25rem solid currentcolor;
    border-right-color: transparent;
    border-radius: var(--radius-50pct);
    animation: spinner-border 0.75s linear infinite;
}

@keyframes spinner-border {
    to { transform: rotate(360deg); }
}
</style>

<template>
    <div class="evidence-annex-block">
        <h4>Evidence & Attachments</h4>

        <div class="attachments-section">
            <div class="attachment-item">
                <div class="attachment-header">
                    <PhFilePdf :size="20" />
                    <span class="attachment-label">Route Map</span>
                </div>
                <label class="checkbox-label">
                    <input
                        type="checkbox"
                        id="attachments.routeMapProvided" v-model="attachments.routeMapProvided"
                        @change="handleUpdate"
                    />
                    <span>Provided</span>
                </label>
            </div>

            <div class="attachment-item">
                <div class="attachment-header">
                    <PhFileImage :size="20" />
                    <span class="attachment-label">Load Photos</span>
                </div>
                <label class="checkbox-label">
                    <input
                        type="checkbox"
                        v-model="attachments.loadPhotosProvided"
                        @change="handleUpdate"
                    />
                    <span>Provided</span>
                </label>
            </div>

            <div class="attachment-item">
                <div class="attachment-header">
                    <PhFileText :size="20" />
                    <span class="attachment-label">Engineering Drawings</span>
                </div>
                <label class="checkbox-label">
                    <input
                        type="checkbox"
                        v-model="attachments.drawingsProvided"
                        @change="handleUpdate"
                    />
                    <span>Provided</span>
                </label>
            </div>

            <div class="attachment-item">
                <div class="attachment-header">
                    <PhTable :size="20" />
                    <span class="attachment-label">Weight Distribution</span>
                </div>
                <label class="checkbox-label">
                    <input
                        type="checkbox"
                        v-model="attachments.weightDistProvided"
                        @change="handleUpdate"
                    />
                    <span>Provided</span>
                </label>
            </div>
            <label class="checkbox-label">
                <input type="checkbox" id="attachments.kmlProvided" v-model="attachments.kmlProvided" @change="handleUpdate" />
                KML route file provided
            </label>
            <label class="checkbox-label">
                <input type="checkbox" id="attachments.clearanceEvidenceProvided" v-model="attachments.clearanceEvidenceProvided" @change="handleUpdate" />
                Clearance evidence provided
            </label>
        </div>

        <div class="notes-section">
            <label>Additional Notes</label>
            <textarea
                v-model="attachments.notes"
                @input="handleUpdate"
                class="form-control"
                rows="4"
                placeholder="Any additional notes about attachments or evidence..."
            ></textarea>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { PhFilePdf, PhFileImage, PhFileText, PhTable } from '@phosphor-icons/vue';

const props = defineProps({
    payload: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(['update']);

const attachments = computed(() => ({
    routeMapProvided: false,
    loadPhotosProvided: false,
    drawingsProvided: false,
    weightDistProvided: false,
    notes: '',
    ...props.payload.attachments
}));

const handleUpdate = () => {
    emit('update', { ...props.payload, attachments: { ...attachments.value } });
};
</script>

<style scoped>
.evidence-annex-block {
    padding: var(--spacing-md);
}

.evidence-annex-block h4 {
    margin: 0 0 var(--spacing-md) 0;
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
}

.attachments-section {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-lg);
}

.attachment-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
}

.attachment-header {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    flex: 1;
}

.attachment-header i {
    font-size: var(--font-size-2xl);
    color: var(--text-secondary);
}

.attachment-label {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
    color: var(--text-primary);
}

.checkbox-label {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    cursor: pointer;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
}

.checkbox-label input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
}

.notes-section {
    padding-top: var(--spacing-md);
    border-top: 1px solid var(--border);
}

.notes-section label {
    display: block;
    font-weight: var(--font-weight-semibold);
    font-size: var(--font-size-base);
    margin-bottom: var(--spacing-xs);
    color: var(--text-primary);
}

.form-control {
    padding: var(--spacing-sm);
    border: 1px solid var(--border);
    border-radius: var(--radius-4px);
    background: var(--bg-surface);
    color: var(--text-primary);
    font-size: var(--font-size-base);
    font-family: inherit;
    resize: vertical;
    width: 100%;
    transition: var(--motion-border-color-200ms);
}

.form-control:focus {
    outline: none;
    border-color: var(--accent);
}
</style>

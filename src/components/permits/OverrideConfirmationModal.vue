<template>
    <div class="override-modal">
        <div class="modal-overlay" @click="$emit('close')"></div>
        <div class="modal-content">
            <div class="modal-header">
                <PhWarning :size="24" class="warning-icon" />
                <h3>Override Engineering Data</h3>
                <button class="btn-close" @click="$emit('close')">
                    <PhX :size="24" />
                </button>
            </div>

            <div class="modal-body">
                <p class="warning-message">
                    You are about to manually override data that was automatically populated from
                    engineering calculations.
                </p>

                <div class="field-info">
                    <div class="info-row">
                        <span class="label">Field:</span>
                        <span class="value">{{ fieldLabel }}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Engineering Value:</span>
                        <span class="value engineering">{{ engineeringValue }}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Your Value:</span>
                        <span class="value manual">{{ manualValue }}</span>
                    </div>
                    <div v-if="calcJobId" class="info-row">
                        <span class="label">Source:</span>
                        <span class="value">Calc Job {{ calcJobId.substring(0, 8) }}</span>
                    </div>
                </div>

                <div class="impact-box">
                    <PhInfo :size="20" />
                    <div>
                        <strong>Impact:</strong>
                        <ul>
                            <li>This field will be marked as manually overridden</li>
                            <li>Future engineering syncs will preserve your value</li>
                            <li>Override will be logged in audit trail</li>
                            <li>Permit status may change based on new value</li>
                        </ul>
                    </div>
                </div>

                <div class="checkbox-container">
                    <input 
                        type="checkbox" 
                        id="confirm-override" 
                        v-model="confirmed"
                    />
                    <label for="confirm-override">
                        I understand this will override engineering-sourced data
                    </label>
                </div>
            </div>

            <div class="modal-footer">
                <button class="btn-secondary" @click="$emit('close')">
                    Cancel
                </button>
                <button
                    class="btn-warning"
                    @click="handleConfirm"
                    :disabled="!confirmed"
                >
                    <PhPencil :size="16" />
                    Confirm Override
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { PhWarning, PhX, PhInfo, PhPencil } from '@phosphor-icons/vue';

defineProps({
    fieldLabel: {
        type: String,
        required: true
    },
    engineeringValue: {
        type: [String, Number],
        required: true
    },
    manualValue: {
        type: [String, Number],
        required: true
    },
    calcJobId: {
        type: String,
        default: null
    }
});

const emit = defineEmits(['close', 'confirm']);

const confirmed = ref(false);

const handleConfirm = () => {
    if (confirmed.value) {
        emit('confirm');
    }
};
</script>

<style scoped>
.override-modal {
    position: fixed;
    inset: 0;
    z-index: var(--layer-1001);
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-overlay {
    position: absolute;
    inset: 0;
    background: var(--palette-black-a50);
}

.modal-content {
    position: relative;
    background: var(--bg-elevated);
    border-radius: var(--radius-md);
    width: 550px;
    max-width: 90vw;
    max-height: 90vh;
    overflow: hidden;
    box-shadow: var(--shadow-offset-0-4-20) var(--palette-black-a30);
}

.modal-header {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-md) var(--spacing-lg);
    border-bottom: 1px solid var(--border);
}

.warning-icon {
    color: var(--warning);
    font-size: var(--font-size-3xl);
}

.modal-header h3 {
    margin: 0;
    flex: 1;
    font-size: var(--font-size-xl);
    color: var(--text-primary);
}

.btn-close {
    background: none;
    border: none;
    color: var(--text-secondary);
    cursor: pointer;
    font-size: var(--font-size-3xl);
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-4px);
    transition: var(--motion-all-200ms);
}

.btn-close:hover {
    background: var(--bg-surface);
}

.modal-body {
    padding: var(--spacing-lg);
    max-height: calc(90vh - 180px);
    overflow-y: auto;
}

.warning-message {
    margin: 0 0 var(--spacing-md) 0;
    font-size: var(--font-size-base);
    color: var(--text-secondary);
    line-height: 1.5;
}

.field-info {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: var(--spacing-md);
    margin-bottom: var(--spacing-md);
}

.info-row {
    display: flex;
    justify-content: space-between;
    padding: var(--spacing-6px) 0;
    font-size: var(--font-size-sm);
}

.info-row .label {
    color: var(--text-secondary);
    font-weight: var(--font-weight-medium);
}

.info-row .value {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
}

.info-row .value.engineering {
    color: var(--palette-sky-459);
}

.info-row .value.manual {
    color: var(--palette-magenta-578);
}

.impact-box {
    display: flex;
    gap: var(--spacing-sm);
    padding: var(--spacing-md);
    background: var(--warning-bg);
    border: 1px solid var(--warning);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    color: var(--text-primary);
    margin-bottom: var(--spacing-md);
}

.impact-box i {
    font-size: var(--font-size-2xl);
    color: var(--warning);
    flex-shrink: 0;
    margin-top: var(--spacing-2px);
}

.impact-box strong {
    display: block;
    margin-bottom: var(--spacing-2xs);
    color: var(--warning);
}

.impact-box ul {
    margin: var(--spacing-2xs) 0 0;
    padding-left: var(--spacing-20px);
}

.impact-box li {
    margin: var(--spacing-2px) 0;
    color: var(--text-secondary);
}

.checkbox-container {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    padding: var(--spacing-sm);
    background: var(--bg-base);
    border-radius: var(--radius-4px);
}

.checkbox-container input[type="checkbox"] {
    width: 18px;
    height: 18px;
    cursor: pointer;
}

.checkbox-container label {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-primary);
    cursor: pointer;
    user-select: none;
}

.modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
    padding: var(--spacing-md) var(--spacing-lg);
    border-top: 1px solid var(--border);
    background: var(--bg-surface);
}

.btn-secondary,
.btn-warning {
    padding: var(--spacing-xs) var(--spacing-md);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: var(--motion-all-200ms);
    display: flex;
    align-items: center;
    gap: 6px;
}

.btn-secondary {
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    color: var(--text-primary);
}

.btn-secondary:hover {
    background: var(--bg-base);
}

.btn-warning {
    background: var(--warning);
    border: 1px solid var(--warning);
    color: var(--palette-white);
}

.btn-warning:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.btn-warning:hover:not(:disabled) {
    background: var(--warning-hover);
}
</style>

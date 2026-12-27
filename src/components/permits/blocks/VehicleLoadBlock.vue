<template>
    <div class="vehicle-load-block">
        <div class="block-section">
            <h4>Overall Transport Dimensions</h4>
            
            <InputWithSource
                label="Width"
                :meta="overall._width_m_meta"
            >
                <ImperialDimensionInput
                    field-id="transport.overall.width_m" aria-label="Width" show-formatted
                    :modelValue="overall.width_m"
                    @update:modelValue="updateOverall('width_m', $event)"
                />
            </InputWithSource>
            
            <InputWithSource
                label="Height"
                :meta="overall._height_m_meta"
            >
                <ImperialDimensionInput
                    field-id="transport.overall.height_m" aria-label="Height" show-formatted
                    :modelValue="overall.height_m"
                    @update:modelValue="updateOverall('height_m', $event)"
                />
            </InputWithSource>
            
            <InputWithSource
                label="Length"
                :meta="overall._length_m_meta"
            >
                <ImperialDimensionInput
                    field-id="transport.overall.length_m" aria-label="Length" show-formatted
                    :modelValue="overall.length_m"
                    @update:modelValue="updateOverall('length_m', $event)"
                />
            </InputWithSource>
        </div>

        <div class="block-section">
            <h4>Weight</h4>
            
            <InputWithSource
                label="Gross Weight"
                :meta="overall._gross_kg_meta"
            >
                <ImperialWeightInput
                    field-id="transport.overall.gross_kg"
                    :modelValue="overall.gross_kg"
                    @update:modelValue="updateOverall('gross_kg', $event)"
                />
            </InputWithSource>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import ImperialDimensionInput from '@/components/permits/inputs/ImperialDimensionInput.vue';
import ImperialWeightInput from '@/components/permits/inputs/ImperialWeightInput.vue';
import InputWithSource from '@/components/permits/InputWithSource.vue';

const props = defineProps({
    payload: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(['update']);

const overall = computed(() => props.payload.transport?.overall ?? {});
const updateOverall = (field, value) => {
    const next = { ...overall.value, [field]: value };
    const key = `_${field}_meta`;
    if (next[key]) next[key] = { source: 'MANUAL' };
    emit('update', {
        ...props.payload,
        transport: { ...props.payload.transport, overall: next }
    });
};
</script>

<style scoped>
.vehicle-load-block {
    padding: var(--spacing-md);
}

.block-section {
    margin-bottom: var(--spacing-lg);
}

.block-section h4 {
    margin: 0 0 var(--spacing-md) 0;
    font-size: var(--font-size-15px);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    border-bottom: 1px solid var(--border);
    padding-bottom: var(--spacing-xs);
}
</style>

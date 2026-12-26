<template>
  <div class="trailer-tab">
    <FaymonvillePicker :current="internalData.fm01?.key" @apply="applyTrailer" />
    <div class="row g-3">
      <div class="col-12">
        <BaseFormField label="Trailer Model / Name" required>
          <input 
            class="form-control"
            v-model="internalData.name" 
            placeholder="e.g. 6-Axle Semi" 
            @input="emitChange"
          />
        </BaseFormField>
      </div>

      <div class="col-6 col-md-3">
        <BaseFormField label="Tare Weight (kg)" required>
          <input 
            class="form-control"
            v-model.number="internalData.tare_weight_kg" 
            type="number" 
            placeholder="0"
            @input="emitChange"
          />
        </BaseFormField>
      </div>

       <div class="col-6 col-md-3">
        <BaseFormField label="Deck Length (m)" required>
          <input 
            class="form-control"
            v-model.number="internalData.deck_length_m" 
             type="number" 
            placeholder="0.00"
            step="0.01"
            @input="emitChange"
          />
        </BaseFormField>
      </div>

       <div class="col-6 col-md-3">
        <BaseFormField label="Deck Height (m)" required>
          <input 
            class="form-control"
            v-model.number="internalData.deck_height_m" 
             type="number" 
            placeholder="0.00"
            step="0.01"
            @input="emitChange"
          />
        </BaseFormField>
      </div>

       <div class="col-6 col-md-3">
        <BaseFormField label="Width (m)" required>
          <input 
            class="form-control"
            v-model.number="internalData.width_m" 
             type="number" 
            placeholder="0.00"
            step="0.01"
            @input="emitChange"
          />
        </BaseFormField>
      </div>
    </div>

    <hr class="my-4" />

    <div class="row">
      <div class="col-12">
        <PdfUpload 
          label="Trailer Spec Sheet" 
          v-model="internalData.document"
          @update:modelValue="emitChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import FaymonvillePicker from '../components/FaymonvillePicker.vue';
import { ref, watch } from 'vue';
import BaseFormField from '@/components/ui/BaseFormField.vue';
import PdfUpload from '../components/PdfUpload.vue';

function applyTrailer(trailer) {
  internalData.value = trailer;
  emitChange();
}

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['update:modelValue', 'change']);

const internalData = ref({ ...props.modelValue });

watch(() => props.modelValue, (newVal) => {
  internalData.value = { ...newVal };
}, { deep: true });

function emitChange() {
  emit('update:modelValue', internalData.value);
  emit('change');
}
</script>

<style scoped>
.trailer-tab {
  padding: 1rem;
  background: var(--palette-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-offset-0-1-3) var(--palette-black-a10);
}
</style>

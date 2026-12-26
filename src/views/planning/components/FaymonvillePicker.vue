<template>
  <div class="mb-3 border rounded p-3">
    <label class="d-block" style="min-width:0">Faymonville · FM-01
      <select v-model="key" class="form-select" style="max-width:100%">
        <option value="">Browse trailer configurations</option>
        <optgroup v-for="region in ['international', 'northAmerica']" :key="region"
          :label="region === 'international' ? 'International' : 'North America'">
          <option v-for="item in choices.filter(c => c.region === region)" :key="item.key" :value="item.key">
            {{ item.label }}
          </option>
        </optgroup>
      </select>
    </label>
    <template v-if="choice">
      <p class="small my-2">
        <b>HOLD · {{ choice.status === 'REFERENCE_ONLY' ? 'Reference only' : 'Screening assembly' }}</b>
        <span v-if="choice.axles"> · {{ choice.axles }} {{ choice.axles === 1 ? "axle" : "axles" }}</span>
        <span v-if="choice.deckLengthM"> · {{ choice.deckLengthM }} m deck</span>
        <span v-if="choice.widthM"> · {{ choice.widthM }} m width</span>
        <span v-if="choice.sampleLegalStatus === 'EXCEEDS'"> · US example exceeds limits</span>
        <span v-if="choice.notes"><br>{{ choice.notes }}</span>
        <br>{{ choice.assumptions || 'Missing data will stay blank. Engineering checks unavailable.' }}
        <a :href="choice.source" target="_blank" rel="noopener noreferrer">OEM source</a>
        <br><a :href="calculatorUrl(key)" target="_blank" rel="noopener noreferrer" data-testid="fm03">
          Open FM-03 calculator
        </a> · Review this selection without changing the plan.
      </p>
      <button type="button" class="btn btn-sm btn-outline-primary" @click="$emit('apply', trailerFor(key))">
        Replace trailer and clear previous evidence
      </button>
    </template>
    <p v-if="current" class="small mt-2 mb-0">Applied · {{ current }} · Engineering HOLD</p>
    <button v-if="current" type="button" class="btn btn-link btn-sm" @click="startManual">
      Start a blank manual trailer
    </button>
  </div>
</template>
<script setup>
import {computed, ref, watch} from 'vue';
import {choices, trailerFor, calculatorUrl} from '../../../utils/fm01.js';
const props = defineProps({current: String});
const emit = defineEmits(['apply']);
function startManual() {
  emit('apply', {
    name: '', type: 'Modular', num_axles: null, width_m: null, length_m: null,
    deck_length_m: null, deck_height_m: null, tare_weight_kg: null
  });
}
const key = ref(props.current || '');
watch(() => props.current, value => { key.value = value || ''; });
const choice = computed(() => choices.find(c => c.key === key.value));
</script>

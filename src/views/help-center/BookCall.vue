<template>
  <div class="book-call">
    <h1 class="text-center mb-5">{{ $t('bookCall') }}</h1>

    <div class="form-container">
      <form @submit.prevent="handleSubmit" class="booking-form">
        <div class="form-group">
          <label for="name">Name *</label>
          <input type="text" id="name" v-model="form.name" required placeholder="Your full name">
        </div>

        <div class="form-group">
          <label for="email">Email *</label>
          <input type="email" id="email" v-model="form.email" required placeholder="your.email@example.com">
        </div>

        <div class="form-group">
          <label for="company">Company</label>
          <input type="text" id="company" v-model="form.company" placeholder="Your company name">
        </div>

        <div class="form-group">
          <label for="topic">Topic *</label>
          <select id="topic" v-model="form.topic" required>
            <option value="">Select a topic</option>
            <option value="setup">Setup Help</option>
            <option value="pricing">Pricing</option>
            <option value="team">Team Collaboration</option>
          </select>
        </div>

        <div class="form-group">
          <label for="message">Additional Notes</label>
          <textarea id="message" v-model="form.message" rows="4"
            placeholder="Any specific questions or requirements?"></textarea>
        </div>

        <button type="submit" class="submit-btn" :disabled="isSubmitting">
          {{ isSubmitting ? 'Submitting...' : 'Book My Call' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const form = ref({
  name: '',
  email: '',
  company: '',
  topic: '',
  message: ''
})

const isSubmitting = ref(false)

const handleSubmit = async () => {
  isSubmitting.value = true

  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000))

  // Reset form
  form.value = {
    name: '',
    email: '',
    company: '',
    topic: '',
    message: ''
  }

  isSubmitting.value = false

  // Show success message (you can use your preferred notification system)
  alert('Thank you! We will contact you shortly to schedule your call.')
}
</script>

<style scoped>
.book-call {
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem;
}

.form-container {
  background: var(--palette-white);
  padding: 2rem;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-offset-0-2-4) var(--palette-black-a10);
}

.form-group {
  margin-bottom: 1.5rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--palette-gray-800);
  font-weight: var(--font-weight-medium);
}

input,
select,
textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--palette-gray-133);
  border-radius: var(--radius-4px);
  font-size: var(--font-size-1rem);
  transition: var(--motion-border-color-200ms);
}

textarea {
  resize: vertical;
  min-height: 100px;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.submit-btn {
  width: 100%;
  padding: 1rem;
  background: var(--accent);
  color: var(--palette-white);
  border: none;
  border-radius: var(--radius-4px);
  font-size: var(--font-size-1rem);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: var(--motion-background-color-200ms);
}

.submit-btn:disabled {
  background: var(--palette-gray-200);
  cursor: not-allowed;
}

.submit-btn:hover:not(:disabled) {
  background: var(--palette-sky-584);
}

@media (width <= 640px) {
  .book-call {
    padding: 1rem;
  }

  .form-container {
    padding: 1rem;
  }
}
</style>
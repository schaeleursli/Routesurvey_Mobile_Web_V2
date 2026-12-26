<template>
  <div class="tips-carousel-overlay" v-if="visible">
    <div class="tips-container">
      <div class="tips-header">
        <span class="pack-title">{{ currentPack.title }}</span>
        <button class="close-btn" @click="close">
            <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <div class="carousel-viewport">
        <transition name="fade-slide" mode="out-in">
             <div class="tip-card" :key="currentTip.id" v-if="currentTip">
                <div class="tip-icon">
                    <i class="bi bi-lightbulb"></i>
                </div>
                <h3 class="tip-title">{{ currentTip.title }}</h3>
                <p class="tip-body">{{ currentTip.body }}</p>

                <div v-if="currentTip.ctaLabel" class="tip-action">
                    <button class="cta-btn" @click="handleCta(currentTip)">
                        {{ currentTip.ctaLabel }} <i class="bi bi-arrow-right"></i>
                    </button>
                </div>
            </div>
             <div class="tip-card mastery-card" v-else key="mastery">
                <div class="tip-icon mastery-icon">
                    <i class="bi bi-check-circle"></i>
                </div>
                <h3 class="tip-title">You're set.</h3>
                <p class="tip-body">Everything else is refinement.</p>
                
                <div class="tip-action">
                    <button class="cta-btn primary" @click="close">
                        Start Surveying
                    </button>
                </div>
            </div>
        </transition>
      </div>

      <div class="tips-footer">
          <div class="progress-dots">
              <span 
                v-for="(tip, idx) in currentPack.tips" 
                :key="tip.id" 
                class="dot"
                :class="{ active: idx === currentIndex, completed: idx < currentIndex }"
                @click="goTo(idx)"
              ></span>
              <span class="dot mastery-dot" :class="{ active: isMastery }"></span>
          </div>
          <div class="nav-controls">
              <button class="nav-btn" @click="prev" :disabled="currentIndex === 0">
                  <i class="bi bi-chevron-left"></i>
              </button>
              <button class="nav-btn" @click="next">
                  <i class="bi bi-chevron-right"></i>
              </button>
          </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { FIELD_GUIDE_PACKS } from '@/config/field_guide_packs';

const props = defineProps({
    packId: {
        type: String,
        default: 'basic'
    },
    visible: {
        type: Boolean,
        default: false
    }
});

const emit = defineEmits(['close', 'complete']);
const router = useRouter();

const currentPack = computed(() => FIELD_GUIDE_PACKS.find(p => p.id === props.packId) || FIELD_GUIDE_PACKS[0]);
const currentIndex = ref(0);
const isMastery = computed(() => currentIndex.value >= currentPack.value.tips.length);

const currentTip = computed(() => {
    if (isMastery.value) return null;
    return currentPack.value.tips[currentIndex.value];
});

const next = () => {
    if (isMastery.value) {
        close();
    } else {
        currentIndex.value++;
    }
};

const prev = () => {
    if (currentIndex.value > 0) currentIndex.value--;
};

const goTo = (idx) => {
    currentIndex.value = idx;
};

const close = () => {
    emit('close');
    if (isMastery.value) {
        emit('complete');
    }
};

const handleCta = (tip) => {
    if (tip.ctaRoute) {
        emit('close');
        router.push(tip.ctaRoute);
    } else {
        next();
    }
};
</script>

<style scoped>
.tips-carousel-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: var(--palette-black-a50);
    backdrop-filter: blur(4px);
    z-index: var(--layer-9999);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
}

.tips-container {
    width: 100%;
    max-width: 480px;
    background: var(--bg-surface, var(--palette-white));
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-offset-0-10-40) var(--palette-black-a20);
    padding: 2rem;
    position: relative;
    overflow: hidden;
}

.tips-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.pack-title {
    font-size: var(--font-size-0-875rem);
    text-transform: uppercase;
    letter-spacing: var(--letter-spacing-1px);
    color: var(--text-tertiary, var(--palette-gray-467));
    font-weight: var(--font-weight-semibold);
}

.close-btn {
    background: none;
    border: none;
    font-size: var(--font-size-1-25rem);
    cursor: pointer;
    color: var(--text-secondary, var(--palette-gray-600));
}

.carousel-viewport {
    min-height: 300px;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.tip-card {
    text-align: center;
}

.tip-icon {
    font-size: var(--font-size-3rem);
    color: var(--accent, var(--palette-blue-473));
    margin-bottom: 1.5rem;
    opacity: 0.9;
}

.mastery-icon {
    color: var(--success, var(--palette-emerald-594));
}

.tip-title {
    font-size: var(--font-size-1-75rem);
    font-weight: var(--font-weight-bold);
    margin-bottom: 1rem;
    line-height: var(--line-height-1-2);
    color: var(--text-primary, var(--palette-gray-933));
}

.tip-body {
    font-size: var(--font-size-1-125rem);
    line-height: var(--line-height-1-6);
    color: var(--text-secondary, var(--palette-gray-733));
    margin-bottom: 2rem;
    max-width: 90%;
    margin-left: auto;
    margin-right: auto;
}

.tip-action {
    margin-top: 1rem;
}

.cta-btn {
    background: var(--palette-white);
    border: 1px solid var(--border, var(--palette-gray-133));
    padding: 0.75rem 1.5rem;
    border-radius: var(--radius-50px);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: var(--motion-all-200ms);
    color: var(--text-primary);
}

.cta-btn:hover {
    border-color: var(--accent, var(--palette-blue-473));
    color: var(--accent, var(--palette-blue-473));
}

.cta-btn.primary {
    background: var(--accent, var(--palette-blue-473));
    color: var(--palette-white);
    border: none;
}

.tips-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 2rem;
}

.progress-dots {
    display: flex;
    gap: 0.5rem;
}

.dot {
    width: 8px;
    height: 8px;
    border-radius: var(--radius-50pct);
    background: var(--bg-alt, var(--palette-gray-67));
    cursor: pointer;
    transition: var(--motion-all-200ms);
}

.dot.active {
    background: var(--accent, var(--palette-blue-473));
    transform: scale(1.2);
}

.dot.completed {
    background: var(--text-tertiary, var(--palette-gray-333));
}

.mastery-dot {
    margin-left: 0.5rem;
    background: var(--success, var(--palette-emerald-594));
    opacity: 0.3;
}
.mastery-dot.active {
    opacity: 1;
}

.nav-controls {
    display: flex;
    gap: 1rem;
}

.nav-btn {
    background: none;
    border: 1px solid var(--border, var(--palette-gray-67));
    width: 40px;
    height: 40px;
    border-radius: var(--radius-50pct);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: var(--motion-all-200ms);
}

.nav-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
}

.nav-btn:hover:not(:disabled) {
    background: var(--bg-alt, var(--palette-gray-67));
}

/* Transitions */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: var(--motion-all-300ms);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>

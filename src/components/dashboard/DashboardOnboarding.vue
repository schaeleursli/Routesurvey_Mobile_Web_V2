<template>
    <div class="onboarding-widget mb-4">
        <div class="onboarding-content">
            <div class="onboarding-icon">
                <i class="bi bi-rocket-takeoff-fill"></i>
            </div>
            <div class="onboarding-text">
                <h3>Welcome to RouteSurvey!</h3>
                <p>New here? Check out our <strong>Quick Start Guide</strong> to master the basics in 5 minutes.</p>
            </div>
            <div class="onboarding-actions">
                <BaseButton variant="primary" @click="navigateToGuide">
                    Get Started
                </BaseButton>
                <button class="dismiss-btn" @click="$emit('dismiss')">
                    <i class="bi bi-x"></i>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { BaseButton } from '@/components/ui';

const router = useRouter()
defineEmits(['dismiss'])

const navigateToGuide = () => {
    router.push('/help-center/quick-start')
}
</script>

<style scoped>
.onboarding-widget {
    background: linear-gradient(135deg, var(--palette-cyan-61) 0%, var(--palette-white) 100%);
    border: 1px solid var(--palette-sky-171);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    box-shadow: var(--shadow-offset-0-4-12) var(--palette-route-blue-a10);
}

.onboarding-content {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    max-width: 1200px;
    margin: 0 auto;
}

.onboarding-icon {
    width: 60px;
    height: 60px;
    background: var(--palette-white);
    border-radius: var(--radius-50pct);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--accent);
    font-size: var(--font-size-1-75rem);
    box-shadow: var(--shadow-offset-0-4-10) var(--palette-black-a5);
}

.onboarding-text {
    flex: 1;
}

.onboarding-text h3 {
    margin: 0 0 0.25rem;
    font-size: var(--font-size-1-25rem);
    color: var(--text-primary);
}

.onboarding-text p {
    margin: 0;
    color: var(--text-secondary);
}

.onboarding-actions {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.dismiss-btn {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: var(--font-size-1-25rem);
    cursor: pointer;
    padding: 0.5rem;
    transition: var(--motion-color-200ms);
}

.dismiss-btn:hover {
    color: var(--text-primary);
}

@media (width <= 768px) {
    .onboarding-content {
        flex-direction: column;
        align-items: flex-start;
        text-align: left;
    }
    
    .onboarding-actions {
        width: 100%;
        justify-content: space-between;
        margin-top: 1rem;
    }
}
</style>

<template>
    <div 
        class="update-banner" 
        :class="{ 'banner-visible': visible }"
        role="status"
        aria-live="polite"
        aria-atomic="true"
    >
        <div class="banner-content">
            <div class="banner-icon" aria-hidden="true">
                <PhArrowsClockwise :size="24" />
            </div>
            <div class="banner-message">
                <strong>Engineering calculation updated</strong>
                <span class="banner-time">{{ updateTimeText }}</span>
            </div>
            <div class="banner-actions">
                <button 
                    class="btn-view" 
                    @click="$emit('view-changes')"
                    aria-label="View changes in engineering calculation"
                    title="View Changes"
                >
                    <PhArrowsLeftRight :size="14" aria-hidden="true" />
                    View Changes
                </button>
                <button 
                    class="btn-sync" 
                    @click="$emit('sync-now')"
                    aria-label="Sync engineering data now"
                    title="Sync Now"
                >
                    <PhDownloadSimple :size="14" aria-hidden="true" />
                    Sync Now
                </button>
                <button 
                    class="btn-dismiss" 
                    @click="$emit('dismiss')"
                    aria-label="Dismiss update notification"
                    title="Dismiss"
                >
                    <PhX :size="14" aria-hidden="true" />
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import { PhArrowsClockwise, PhArrowsLeftRight, PhDownloadSimple, PhX } from '@phosphor-icons/vue';

const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    updatedAt: {
        type: String,
        default: null
    }
});

defineEmits(['view-changes', 'sync-now', 'dismiss']);

const updateTimeText = computed(() => {
    if (!props.updatedAt) return '';
    
    const date = new Date(props.updatedAt);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins === 1) return '1 minute ago';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
});
</script>

<style scoped>
.update-banner {
    position: fixed;
    top: -100px;
    left: 50%;
    transform: translateX(-50%);
    z-index: var(--layer-900);
    transition: var(--motion-top-300ms-ease-out);
    max-width: 600px;
    width: calc(100% - 32px);
}

.banner-visible {
    top: 80px;
}

.banner-content {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-md) var(--spacing-lg);
    background: linear-gradient(135deg, var(--palette-amber-425) 0%, var(--palette-amber-500-s100) 100%);
    color: var(--palette-white);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-offset-0-4-12) var(--palette-black-a15);
}

.banner-icon {
    font-size: var(--font-size-3xl);
    animation: rotate 2s linear infinite;
}

@keyframes rotate {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

.banner-message {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.banner-message strong {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
}

.banner-time {
    font-size: var(--font-size-xs);
    opacity: 0.9;
}

.banner-actions {
    display: flex;
    gap: var(--spacing-xs);
}

.banner-actions button {
    padding: var(--spacing-6px) var(--spacing-sm);
    border: none;
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: var(--motion-all-200ms);
    display: flex;
    align-items: center;
    gap: 4px;
}

.btn-view,
.btn-sync {
    background: var(--palette-white-a20);
    color: var(--palette-white);
    backdrop-filter: blur(10px);
}

.btn-view:hover,
.btn-sync:hover {
    background: var(--palette-white-a30);
}

.btn-dismiss {
    background: var(--palette-black-a20);
    color: var(--palette-white);
    width: 32px;
    height: 32px;
    padding: 0;
    justify-content: center;
}

.btn-dismiss:hover {
    background: var(--palette-black-a30);
}
</style>

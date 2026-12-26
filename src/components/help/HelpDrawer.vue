<template>
  <Drawer 
    v-model:visible="helpStore.isOpen" 
    position="right" 
    class="help-drawer"
    :modal="false"
    :dismissable="true"
    :showCloseIcon="true"
    style="width: 400px; max-width: 90vw;"
    append-to="body"
  >
    <template #header>
        <div class="help-header">
            <div class="ai-avatar">
                <PhRobot :size="20" weight="fill" />
            </div>
            <div class="header-text">
                <h3>Help Assistant</h3>
                <span class="context-badge" v-if="helpStore.currentContext !== 'global'">
                    {{ formatContext(helpStore.currentContext) }}
                </span>
            </div>
        </div>
    </template>

    <div class="help-content">
        <!-- Search Section -->
        <div class="search-section">
            <IconField iconPosition="left" class="w-100">
                <PhMagnifyingGlass :size="16" />
                <InputText 
                    v-model="helpStore.searchQuery" 
                    placeholder="Search help articles..." 
                    class="w-100 search-input"
                    autofocus
                />
            </IconField>
        </div>

        <!-- Search Results (if searching) -->
        <div v-if="helpStore.searchQuery.length >= 2" class="results-section">
            <div v-if="helpStore.searchResults.length > 0">
                <h6 class="section-title">Search Results</h6>
                <div 
                    v-for="article in helpStore.searchResults" 
                    :key="article.id" 
                    class="help-card"
                    @click="helpStore.openArticle(article.id)"
                >
                    <i :class="['bi', article.icon]"></i>
                    <div class="card-content">
                        <h5>{{ article.title }}</h5>
                        <p>{{ truncate(article.content, 60) }}</p>
                    </div>
                    <PhCaretRight :size="16" class="arrow" />
                </div>
            </div>
            <div v-else class="no-results">
                <PhSmileyMeh :size="32" />

                <p>I couldn't find an answer for that.</p>
                <Button label="Contact Support" link size="small" />
            </div>
        </div>

        <!-- Default View (Context Aware) -->
        <div v-else class="default-view">
            <!-- Suggested for this page -->
            <div class="section mb-4" v-if="helpStore.activeContextArticles.length > 0">
                <h6 class="section-title">
                    <PhSparkle :size="18" class="text-primary me-2" />
                    Suggested for This Page
                </h6>
                <div class="cards-list">
                    <div 
                        v-for="article in helpStore.activeContextArticles" 
                        :key="article.id" 
                        class="help-card featured"
                        @click="helpStore.openArticle(article.id)"
                    >
                        <div class="card-icon-wrapper">
                            <i :class="['bi', article.icon]"></i>
                        </div>
                        <div class="card-content">
                            <h5>{{ article.title }}</h5>
                            <p v-if="article.summary">{{ article.summary }}</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Quick Actions -->
             <div class="section mb-4">
                <h6 class="section-title">Quick Actions</h6>
                <div class="quick-actions-grid">
                    <button class="action-btn" aria-label="Contact Support">
                        <PhEnvelope :size="20" />
                        <span>Contact</span>
                    </button>
                    <button class="action-btn" aria-label="View Guides">
                        <PhBook :size="20" />
                        <span>Guides</span>
                    </button>
                    <button class="action-btn" aria-label="Report a Bug">
                        <PhBug :size="20" />
                        <span>Report Bug</span>
                    </button>
                    <router-link to="/help-center" class="action-btn link-btn" aria-label="Open Full Help Center">
                        <PhArrowsOut :size="20" />
                        <span>Full Help</span>
                    </router-link>
                </div>
             </div>

             <!-- Did you know? -->
             <div v-if="!tipDismissed" class="did-you-know">
                <div class="bulb-icon">
                    <PhLightbulb :size="20" weight="fill" />
                </div>
                <div class="tip-content">
                    <strong>Did you know?</strong>
                    <p>You can use <kbd>Cmd+K</kbd> to open the global search bar from anywhere.</p>
                </div>
                <button class="dismiss-tip-btn" @click="dismissTip" aria-label="Dismiss tip">
                    <PhX :size="16" />
                </button>
             </div>
        </div>
    </div>

    <!-- Footer -->
    <template #footer>
        <div class="help-footer">
            <span>Powered by RouteSurvey Knowledge</span>
        </div>
    </template>
  </Drawer>
</template>

<script setup>
import { useHelpStore } from '@/stores/help';
import Drawer from 'primevue/drawer';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import IconField from 'primevue/iconfield';
import {
    PhRobot, PhMagnifyingGlass, PhCaretRight, PhSmileyMeh, PhSparkle,
    PhEnvelope, PhBook, PhBug, PhArrowsOut, PhLightbulb, PhX
} from '@phosphor-icons/vue';

const helpStore = useHelpStore();

// Tip dismissal state
const tipDismissed = ref(localStorage.getItem('helpTipDismissed') === 'true');

function dismissTip() {
    tipDismissed.value = true;
    localStorage.setItem('helpTipDismissed', 'true');
}

function formatContext(ctx) {
    if (ctx === 'plan-route') return 'Planning';
    if (ctx === 'route-viewer') return 'Survey';
    if (ctx === 'reporting') return 'Reporting';
    return 'General';
}

function truncate(text, length) {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
}

// Global Shortcut for Help
import { ref, onMounted, onUnmounted } from 'vue';

function handleKeydown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        helpStore.toggle();
    }
}

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
/* Ensure the drawer sits above navbar (z-index: 2000) and covers full viewport */
.help-drawer {
    z-index: var(--layer-10000) !important;
}

/* Override PrimeVue Drawer positioning and z-index */
:deep(.p-drawer) {
    z-index: var(--layer-10000) !important;
    position: fixed !important;
    top: 0 !important;
    right: 0 !important;
    height: 100vh !important;
    max-height: 100vh !important;
}

:deep(.p-drawer-mask) {
    z-index: var(--layer-9999) !important;
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
}

:deep(.p-drawer-content) {
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
}

.help-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding-bottom: 0.5rem;
}

.ai-avatar {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, var(--primary-color, var(--palette-blue-500)), var(--palette-sky-500-s100));
    border-radius: var(--radius-50pct);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--palette-white);
    font-size: var(--font-size-1-25rem);
    box-shadow: var(--shadow-offset-0-4-10) var(--palette-black-a10);
}

.header-text h3 {
    margin: 0;
    font-size: var(--font-size-1-2rem);
    font-weight: var(--font-weight-bold);
}

.context-badge {
    font-size: var(--font-size-0-75rem);
    background: var(--palette-slate-75);
    padding: var(--spacing-2px) var(--spacing-xs);
    border-radius: var(--radius-lg);
    color: var(--palette-slate-543);
}

.search-section {
    position: sticky;
    top: 0;
    background: var(--palette-white); /* or var(--surface-card) */
    z-index: var(--layer-10);
    padding-bottom: 1rem;
}

.search-input {
    border-radius: var(--radius-20px);
    padding-left: 2.5rem;
}

.section-title {
    font-size: var(--font-size-0-8rem);
    text-transform: none;
    letter-spacing: var(--letter-spacing-0-3px);
    color: var(--text-secondary, var(--palette-gray-467));
    margin-bottom: 1rem;
    font-weight: var(--font-weight-semibold);
}

.cards-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.help-card {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
    background: var(--palette-white);
    border: 1px solid var(--palette-gray-59);
    border-radius: var(--radius-lg);
    cursor: pointer;
    transition: var(--motion-all-200ms);
}

.help-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-offset-0-4-12) var(--palette-black-a5);
    border-color: var(--primary-color-light, var(--palette-blue-100));
}

.help-card.featured {
    background: linear-gradient(to right bottom, var(--palette-white), var(--palette-slate-24));
    border-left: 4px solid var(--primary-color, var(--palette-blue-500));
}

.card-icon-wrapper {
    width: 32px;
    height: 32px;
    background: var(--palette-blue-33);
    color: var(--primary-color, var(--palette-blue-500));
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
}

.card-content h5 {
    margin: 0 0 0.25rem;
    font-size: var(--font-size-0-95rem);
    font-weight: var(--font-weight-semibold);
}

.card-content p {
    margin: 0;
    font-size: var(--font-size-0-85rem);
    color: var(--palette-gray-600);
    line-height: var(--line-height-1-4);
}

.arrow {
    margin-left: auto;
    color: var(--palette-gray-200);
}

.quick-actions-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.5rem;
}

.action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    padding: 0.75rem 0.5rem;
    min-height: 64px;
    min-width: 64px;
    background: var(--bg-elevated, var(--palette-slate-24));
    border: 1px solid var(--border, var(--palette-slate-75));
    border-radius: var(--radius-10px);
    color: var(--text-secondary, var(--palette-gray-667));
    font-size: var(--font-size-0-7rem);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
    transition: var(--motion-all-200ms);
    text-decoration: none;
    text-align: center;
}

.action-btn:hover {
    background: var(--bg-surface, var(--palette-slate-75));
    color: var(--accent, var(--palette-blue-500));
    border-color: var(--accent, var(--palette-blue-500));
    transform: translateY(-2px);
}

.action-btn:focus {
    outline: none;
    box-shadow: var(--shadow-offset-0-0-0-3) var(--palette-route-blue-a20);
    border-color: var(--accent, var(--palette-blue-500));
}

.action-btn i {
    font-size: var(--font-size-1-25rem);
    line-height: 1;
}

.action-btn span {
    line-height: var(--line-height-1-2);
    white-space: nowrap;
}

.did-you-know {
    margin-top: 2rem;
    background: var(--palette-amber-59);
    padding: 1rem;
    border-radius: var(--radius-10px);
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    position: relative;
    border: 1px solid var(--palette-amber-245);
}

.bulb-icon {
    color: var(--palette-amber-439);
    font-size: var(--font-size-1-3rem);
    flex-shrink: 0;
}

.tip-content {
    flex: 1;
}

.tip-content strong {
    font-size: var(--font-size-0-9rem);
    color: var(--palette-orange-710);
}

.tip-content p {
    font-size: var(--font-size-0-85rem);
    margin: 0.35rem 0 0;
    color: var(--palette-orange-659);
    line-height: 1.5;
}

.tip-content kbd {
    background: var(--palette-amber-61);
    border: 1px solid var(--palette-amber-151);
    border-radius: var(--radius-4px);
    padding: var(--spacing-2px) var(--spacing-6px);
    font-family: inherit;
    font-size: var(--font-size-0-8rem);
    font-weight: var(--font-weight-semibold);
    color: var(--palette-orange-549);
}

.dismiss-tip-btn {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: none;
    border: none;
    color: var(--palette-slate-310);
    cursor: pointer;
    padding: var(--spacing-2xs);
    border-radius: var(--radius-4px);
    transition: var(--motion-color-200ms);
}

.dismiss-tip-btn:hover {
    color: var(--palette-orange-710);
}

.help-footer {
    text-align: center;
    font-size: var(--font-size-0-75rem);
    color: var(--palette-gray-333);
}

/* Dark Mode Overrides */
[data-bs-theme="dark"] .search-section {
    background: var(--bg-surface, var(--palette-slate-869));
}

[data-bs-theme="dark"] .help-card {
    background: var(--palette-slate-812);
    border-color: var(--palette-slate-771);
    color: var(--palette-slate-24);
}

[data-bs-theme="dark"] .help-card p {
    color: var(--palette-slate-290);
}

[data-bs-theme="dark"] .action-btn {
    background: var(--palette-slate-812);
    border-color: var(--palette-slate-771);
    color: var(--palette-slate-290);
}

[data-bs-theme="dark"] .action-btn:hover {
    background: var(--palette-slate-773);
    color: var(--accent, var(--palette-route-blue));
    border-color: var(--accent, var(--palette-route-blue));
}

[data-bs-theme="dark"] .did-you-know {
    background: var(--palette-amber-880);
    border-color: var(--palette-amber-820);
}

[data-bs-theme="dark"] .tip-content strong {
    color: var(--palette-amber-345);
}

[data-bs-theme="dark"] .tip-content p {
    color: var(--palette-amber-149);
}

[data-bs-theme="dark"] .tip-content kbd {
    background: var(--palette-yellow-855);
    border-color: var(--palette-yellow-786);
    color: var(--palette-amber-486);
}

[data-bs-theme="dark"] .dismiss-tip-btn {
    color: var(--palette-slate-529);
}

[data-bs-theme="dark"] .dismiss-tip-btn:hover {
    color: var(--palette-amber-149);
}
</style>

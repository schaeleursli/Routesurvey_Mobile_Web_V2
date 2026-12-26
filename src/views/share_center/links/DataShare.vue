<template>
    <div class="data-share-page">
        <div class="page-header">
            <h2 class="page-title">
                <i class="fas fa-database"></i>
                Shared Data
            </h2>
            <p class="page-description">
                Comprehensive survey data with measurements, statistics, and analysis
            </p>
        </div>

        <div class="data-content">
            <div class="data-overview">
                <div class="overview-cards">
                    <div class="overview-card">
                        <div class="card-header">
                            <i class="fas fa-chart-line"></i>
                            <h3>Data Points</h3>
                        </div>
                        <div class="card-value">1,247</div>
                        <div class="card-description">Total measurements collected</div>
                    </div>
                    <div class="overview-card">
                        <div class="card-header">
                            <i class="fas fa-clock"></i>
                            <h3>Collection Time</h3>
                        </div>
                        <div class="card-value">2h 15m</div>
                        <div class="card-description">Active survey duration</div>
                    </div>
                    <div class="overview-card">
                        <div class="card-header">
                            <i class="fas fa-calendar-alt"></i>
                            <h3>Survey Date</h3>
                        </div>
                        <div class="card-value">Dec 15, 2024</div>
                        <div class="card-description">Data collection date</div>
                    </div>
                    <div class="overview-card">
                        <div class="card-header">
                            <i class="fas fa-user"></i>
                            <h3>Surveyor</h3>
                        </div>
                        <div class="card-value">Team A</div>
                        <div class="card-description">Field survey team</div>
                    </div>
                </div>
            </div>

            <div class="data-sections">
                <div class="data-section">
                    <h3 class="section-title">
                        <i class="fas fa-chart-bar"></i>
                        Survey Statistics
                    </h3>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-header">
                                <span class="stat-label">Average Speed</span>
                                <i class="fas fa-tachometer-alt"></i>
                            </div>
                            <div class="stat-value">65 km/h</div>
                            <div class="stat-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                +5% from baseline
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-header">
                                <span class="stat-label">Surface Quality</span>
                                <i class="fas fa-road"></i>
                            </div>
                            <div class="stat-value">8.5/10</div>
                            <div class="stat-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                +0.3 from last survey
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-header">
                                <span class="stat-label">Traffic Density</span>
                                <i class="fas fa-car"></i>
                            </div>
                            <div class="stat-value">Medium</div>
                            <div class="stat-trend neutral">
                                <i class="fas fa-minus"></i>
                                No change
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-header">
                                <span class="stat-label">Safety Score</span>
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <div class="stat-value">9.2/10</div>
                            <div class="stat-trend positive">
                                <i class="fas fa-arrow-up"></i>
                                +0.1 improvement
                            </div>
                        </div>
                    </div>
                </div>

                <div class="data-section">
                    <h3 class="section-title">
                        <i class="fas fa-table"></i>
                        Data Categories
                    </h3>
                    <div class="categories-grid">
                        <div class="category-card">
                            <div class="category-icon">
                                <i class="fas fa-road"></i>
                            </div>
                            <div class="category-content">
                                <h4>Road Conditions</h4>
                                <p>Surface quality, potholes, cracks, and wear patterns</p>
                                <div class="category-stats">
                                    <span class="stat-item">342 measurements</span>
                                    <span class="stat-item">15 issues found</span>
                                </div>
                            </div>
                        </div>
                        <div class="category-card">
                            <div class="category-icon">
                                <i class="fas fa-traffic-light"></i>
                            </div>
                            <div class="category-content">
                                <h4>Traffic Analysis</h4>
                                <p>Flow patterns, congestion points, and volume data</p>
                                <div class="category-stats">
                                    <span class="stat-item">156 measurements</span>
                                    <span class="stat-item">8 congestion points</span>
                                </div>
                            </div>
                        </div>
                        <div class="category-card">
                            <div class="category-icon">
                                <i class="fas fa-bridge"></i>
                            </div>
                            <div class="category-content">
                                <h4>Infrastructure</h4>
                                <p>Bridges, tunnels, signage, and safety features</p>
                                <div class="category-stats">
                                    <span class="stat-item">89 measurements</span>
                                    <span class="stat-item">3 structures assessed</span>
                                </div>
                            </div>
                        </div>
                        <div class="category-card">
                            <div class="category-icon">
                                <i class="fas fa-leaf"></i>
                            </div>
                            <div class="category-content">
                                <h4>Environmental</h4>
                                <p>Air quality, noise levels, and environmental factors</p>
                                <div class="category-stats">
                                    <span class="stat-item">234 measurements</span>
                                    <span class="stat-item">Good air quality</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="data-section">
                    <h3 class="section-title">
                        <i class="fas fa-exclamation-triangle"></i>
                        Issues Identified
                    </h3>
                    <div class="issues-list">
                        <div class="issue-item high">
                            <div class="issue-priority">High Priority</div>
                            <div class="issue-content">
                                <h4>Pothole at KM 23.5</h4>
                                <p>Large pothole requiring immediate repair. Located in the right lane.</p>
                                <div class="issue-meta">
                                    <span class="meta-item">
                                        <i class="fas fa-map-marker-alt"></i>
                                        KM 23.5
                                    </span>
                                    <span class="meta-item">
                                        <i class="fas fa-ruler"></i>
                                        40cm diameter
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="issue-item medium">
                            <div class="issue-priority">Medium Priority</div>
                            <div class="issue-content">
                                <h4>Faded Road Markings</h4>
                                <p>Multiple sections with faded lane markings affecting visibility.</p>
                                <div class="issue-meta">
                                    <span class="meta-item">
                                        <i class="fas fa-map-marker-alt"></i>
                                        KM 12-18
                                    </span>
                                    <span class="meta-item">
                                        <i class="fas fa-ruler"></i>
                                        6km affected
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="issue-item low">
                            <div class="issue-priority">Low Priority</div>
                            <div class="issue-content">
                                <h4>Minor Surface Cracking</h4>
                                <p>Surface cracks observed but not affecting structural integrity.</p>
                                <div class="issue-meta">
                                    <span class="meta-item">
                                        <i class="fas fa-map-marker-alt"></i>
                                        Multiple locations
                                    </span>
                                    <span class="meta-item">
                                        <i class="fas fa-ruler"></i>
                                        &lt;5mm width
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="data-actions">
            <button class="action-btn primary">
                <i class="fas fa-download"></i>
                Download Raw Data
            </button>
            <button class="action-btn secondary">
                <i class="fas fa-chart-line"></i>
                View Analytics
            </button>
            <button class="action-btn secondary">
                <i class="fas fa-file-export"></i>
                Export Report
            </button>
        </div>
    </div>
</template>

<script setup>
// DataShare page component for public viewing
</script>

<style scoped>
.data-share-page {
    background: var(--palette-white);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-offset-0-4-20) var(--palette-black-a10);
    overflow: hidden;
}

.page-header {
    padding: 2rem;
    background: linear-gradient(135deg, var(--palette-violet-492) 0%, var(--palette-purple-527) 100%);
    color: var(--palette-white);
}

.page-title {
    font-size: var(--font-size-2rem);
    font-weight: var(--font-weight-bold);
    margin: 0 0 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.page-title i {
    font-size: var(--font-size-1-8rem);
}

.page-description {
    font-size: var(--font-size-1-1rem);
    margin: 0;
    opacity: 0.9;
}

.data-content {
    padding: 2rem;
}

.data-overview {
    margin-bottom: 2rem;
}

.overview-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
}

.overview-card {
    background: var(--palette-slate-24);
    border-radius: var(--radius-md);
    padding: 1.5rem;
    text-align: center;
    transition: var(--motion-transform-200ms);
}

.overview-card:hover {
    transform: translateY(-2px);
}

.card-header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
    color: var(--palette-violet-492);
}

.card-header i {
    font-size: var(--font-size-1-2rem);
}

.card-header h3 {
    margin: 0;
    font-size: var(--font-size-1rem);
    font-weight: var(--font-weight-semibold);
}

.card-value {
    font-size: var(--font-size-2rem);
    font-weight: var(--font-weight-bold);
    color: var(--palette-slate-686);
    margin-bottom: 0.5rem;
}

.card-description {
    font-size: var(--font-size-0-9rem);
    color: var(--palette-slate-543);
}

.data-sections {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.data-section {
    background: var(--palette-slate-24);
    border-radius: var(--radius-md);
    padding: 1.5rem;
}

.section-title {
    font-size: var(--font-size-1-3rem);
    font-weight: var(--font-weight-semibold);
    color: var(--palette-slate-686);
    margin: 0 0 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid var(--palette-slate-75);
}

.section-title i {
    color: var(--palette-violet-492);
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.stat-card {
    background: var(--palette-white);
    border-radius: var(--radius-md);
    padding: 1rem;
    border-left: 4px solid var(--palette-violet-492);
}

.stat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
}

.stat-label {
    font-size: var(--font-size-0-9rem);
    color: var(--palette-slate-543);
    font-weight: var(--font-weight-medium);
}

.stat-header i {
    color: var(--palette-violet-492);
    font-size: var(--font-size-1rem);
}

.stat-value {
    font-size: var(--font-size-1-5rem);
    font-weight: var(--font-weight-bold);
    color: var(--palette-slate-686);
    margin-bottom: 0.25rem;
}

.stat-trend {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    font-size: var(--font-size-0-8rem);
    font-weight: var(--font-weight-medium);
}

.stat-trend.positive {
    color: var(--success);
}

.stat-trend.negative {
    color: var(--error);
}

.stat-trend.neutral {
    color: var(--palette-slate-543);
}

.categories-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
}

.category-card {
    background: var(--palette-white);
    border-radius: var(--radius-md);
    padding: 1rem;
    display: flex;
    gap: 1rem;
    border-left: 4px solid var(--palette-violet-492);
}

.category-icon {
    width: 50px;
    height: 50px;
    border-radius: var(--radius-50pct);
    background: linear-gradient(135deg, var(--palette-violet-492) 0%, var(--palette-purple-527) 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--palette-white);
    font-size: var(--font-size-1-2rem);
    flex-shrink: 0;
}

.category-content h4 {
    margin: 0 0 0.5rem;
    color: var(--palette-slate-686);
    font-size: var(--font-size-1-1rem);
}

.category-content p {
    margin: 0 0 0.75rem;
    color: var(--palette-slate-543);
    font-size: var(--font-size-0-9rem);
    line-height: var(--line-height-1-4);
}

.category-stats {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
}

.stat-item {
    font-size: var(--font-size-0-8rem);
    color: var(--palette-violet-492);
    font-weight: var(--font-weight-medium);
}

.issues-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.issue-item {
    background: var(--palette-white);
    border-radius: var(--radius-md);
    padding: 1rem;
    border-left: 4px solid var(--palette-slate-543);
}

.issue-item.high {
    border-left-color: var(--error);
}

.issue-item.medium {
    border-left-color: var(--warning);
}

.issue-item.low {
    border-left-color: var(--success);
}

.issue-priority {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: var(--radius-15px);
    font-size: var(--font-size-0-8rem);
    font-weight: var(--font-weight-semibold);
    text-transform: uppercase;
    margin-bottom: 0.5rem;
}

.issue-item.high .issue-priority {
    background: var(--error);
    color: var(--palette-white);
}

.issue-item.medium .issue-priority {
    background: var(--warning);
    color: var(--palette-slate-855);
}

.issue-item.low .issue-priority {
    background: var(--success);
    color: var(--palette-white);
}

.issue-content h4 {
    margin: 0 0 0.5rem;
    color: var(--palette-slate-686);
    font-size: var(--font-size-1-1rem);
}

.issue-content p {
    margin: 0 0 0.75rem;
    color: var(--palette-slate-543);
    line-height: var(--line-height-1-4);
}

.issue-meta {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
}

.meta-item {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    font-size: var(--font-size-0-8rem);
    color: var(--palette-slate-543);
}

.data-actions {
    padding: 2rem;
    background: var(--palette-slate-24);
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
}

.action-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: var(--radius-sm);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
    transition: var(--motion-all-200ms);
    font-size: var(--font-size-1rem);
}

.action-btn.primary {
    background: var(--palette-violet-492);
    color: var(--palette-white);
}

.action-btn.primary:hover {
    background: var(--palette-violet-582);
}

.action-btn.secondary {
    background: var(--palette-white);
    color: var(--palette-slate-686);
    border: 1px solid var(--palette-slate-114);
}

.action-btn.secondary:hover {
    background: var(--palette-slate-75);
}

@media (width <= 768px) {
    .page-header {
        padding: 1.5rem;
    }

    .page-title {
        font-size: var(--font-size-1-5rem);
    }

    .data-content {
        padding: 1rem;
    }

    .overview-cards {
        grid-template-columns: 1fr;
    }

    .stats-grid {
        grid-template-columns: 1fr;
    }

    .categories-grid {
        grid-template-columns: 1fr;
    }

    .category-card {
        flex-direction: column;
        text-align: center;
    }

    .issue-meta {
        flex-direction: column;
        gap: 0.5rem;
    }

    .data-actions {
        padding: 1rem;
        flex-direction: column;
    }

    .action-btn {
        width: 100%;
        justify-content: center;
    }
}
</style>
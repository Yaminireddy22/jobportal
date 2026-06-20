/**
 * UI Module - Handles all DOM interactions and rendering
 */
const UI = (() => {
    // DOM Elements
    const elements = {
        jobsContainer: document.getElementById('jobsContainer'),
        searchInput: document.getElementById('searchInput'),
        locationFilter: document.getElementById('locationFilter'),
        companyFilter: document.getElementById('companyFilter'),
        jobTypeFilters: document.querySelectorAll('.job-type-filter'),
        sortSelect: document.getElementById('sortSelect'),
        themeToggle: document.getElementById('themeToggle'),
        resetFilters: document.getElementById('resetFilters'),
        resultsCount: document.getElementById('resultsCount'),
        errorMessage: document.getElementById('errorMessage'),
        retryButton: document.getElementById('retryButton'),
        emptyState: document.getElementById('emptyState'),
        paginationContainer: document.getElementById('paginationContainer'),
        prevBtn: document.getElementById('prevBtn'),
        nextBtn: document.getElementById('nextBtn'),
        currentPageSpan: document.getElementById('currentPage'),
        totalPagesSpan: document.getElementById('totalPages'),
        jobModal: document.getElementById('jobModal'),
        modalTitle: document.getElementById('modalTitle'),
        modalBody: document.getElementById('modalBody'),
        modalClose: document.getElementById('modalClose')
    };

    const ITEMS_PER_PAGE = 6;
    let currentPage = 1;
    let filteredJobs = [];

    /**
     * Initialize theme
     */
    const initTheme = () => {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        elements.themeToggle.addEventListener('click', toggleTheme);
    };

    /**
     * Toggle theme
     */
    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    };

    /**
     * Render job card HTML
     */
    const createJobCardHTML = (job) => {
        return `
            <article class="job-card" role="listitem">
                <div class="job-header">
                    <div>
                        <h3 class="job-title">${escapeHtml(job.title)}</h3>
                        <p class="job-company">${escapeHtml(job.company)}</p>
                    </div>
                </div>
                
                <div class="job-meta">
                    <div class="job-meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                        ${escapeHtml(job.location)}
                    </div>
                    <div class="job-meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                            <polyline points="16 2 16 6 8 6 8 2"/>
                        </svg>
                        Posted: ${formatDate(job.postedDate)}
                    </div>
                </div>

                <p class="job-description">${escapeHtml(job.description.substring(0, 120))}...</p>

                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div class="job-tags">
                        ${job.requirements.slice(0, 2).map(req => 
                            `<span class="job-tag">${escapeHtml(req)}</span>`
                        ).join('')}
                        ${job.requirements.length > 2 ? 
                            `<span class="job-tag">+${job.requirements.length - 2} more</span>` 
                            : ''}
                    </div>
                    <span class="job-type ${job.type === 'Part-time' ? 'part-time' : ''}">
                        ${escapeHtml(job.type)}
                    </span>
                </div>

                <p class="job-salary">${escapeHtml(job.salary)}</p>
            </article>
        `;
    };

    /**
     * Render jobs
     */
    const renderJobs = (jobs) => {
        if (jobs.length === 0) {
            showEmptyState();
            hidePagination();
            return;
        }

        hideEmptyState();
        showPagination();

        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const paginatedJobs = jobs.slice(startIndex, endIndex);

        elements.jobsContainer.innerHTML = paginatedJobs
            .map(job => createJobCardHTML(job))
            .join('');

        // Add click listeners to job cards
        document.querySelectorAll('.job-card').forEach((card, index) => {
            card.addEventListener('click', () => {
                const job = paginatedJobs[index];
                showJobModal(job);
            });
        });

        updatePagination(jobs.length);
        updateResultsCount(jobs.length);
    };

    /**
     * Show loading state
     */
    const showLoading = () => {
        elements.jobsContainer.innerHTML = `
            <div class="job-card skeleton" role="presentation" aria-hidden="true">
                <div class="skeleton-header"></div>
                <div class="skeleton-line"></div>
                <div class="skeleton-line short"></div>
                <div class="skeleton-tags">
                    <div class="skeleton-tag"></div>
                    <div class="skeleton-tag"></div>
                </div>
            </div>
            <div class="job-card skeleton" role="presentation" aria-hidden="true">
                <div class="skeleton-header"></div>
                <div class="skeleton-line"></div>
                <div class="skeleton-line short"></div>
                <div class="skeleton-tags">
                    <div class="skeleton-tag"></div>
                    <div class="skeleton-tag"></div>
                </div>
            </div>
            <div class="job-card skeleton" role="presentation" aria-hidden="true">
                <div class="skeleton-header"></div>
                <div class="skeleton-line"></div>
                <div class="skeleton-line short"></div>
                <div class="skeleton-tags">
                    <div class="skeleton-tag"></div>
                    <div class="skeleton-tag"></div>
                </div>
            </div>
        `;
        hideError();
        hideEmptyState();
    };

    /**
     * Show error message
     */
    const showError = () => {
        elements.errorMessage.style.display = 'flex';
        elements.jobsContainer.innerHTML = '';
        hidePagination();
    };

    /**
     * Hide error message
     */
    const hideError = () => {
        elements.errorMessage.style.display = 'none';
    };

    /**
     * Show empty state
     */
    const showEmptyState = () => {
        elements.emptyState.style.display = 'block';
        elements.jobsContainer.innerHTML = '';
    };

    /**
     * Hide empty state
     */
    const hideEmptyState = () => {
        elements.emptyState.style.display = 'none';
    };

    /**
     * Show pagination
     */
    const showPagination = () => {
        elements.paginationContainer.style.display = 'flex';
    };

    /**
     * Hide pagination
     */
    const hidePagination = () => {
        elements.paginationContainer.style.display = 'none';
    };

    /**
     * Update pagination
     */
    const updatePagination = (totalJobs) => {
        const totalPages = Math.ceil(totalJobs / ITEMS_PER_PAGE);
        
        elements.currentPageSpan.textContent = currentPage;
        elements.totalPagesSpan.textContent = totalPages;
        
        elements.prevBtn.disabled = currentPage === 1;
        elements.nextBtn.disabled = currentPage === totalPages;
    };

    /**
     * Update results count
     */
    const updateResultsCount = (count) => {
        if (count === 0) {
            elements.resultsCount.textContent = 'No jobs found';
            elements.resultsCount.setAttribute('aria-live', 'polite');
        } else {
            elements.resultsCount.textContent = `Showing ${count} job${count !== 1 ? 's' : ''}`;
            elements.resultsCount.setAttribute('aria-live', 'polite');
        }
    };

    /**
     * Get filter values
     */
    const getFilterValues = () => {
        const jobTypes = Array.from(elements.jobTypeFilters)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.value);

        return {
            search: elements.searchInput.value,
            location: elements.locationFilter.value,
            company: elements.companyFilter.value,
            jobTypes: jobTypes,
            sortBy: elements.sortSelect.value
        };
    };

    /**
     * Reset filters
     */
    const resetFilters = () => {
        elements.searchInput.value = '';
        elements.locationFilter.value = '';
        elements.companyFilter.value = '';
        elements.jobTypeFilters.forEach(checkbox => checkbox.checked = false);
        elements.sortSelect.value = 'recent';
        currentPage = 1;
    };

    /**
     * Show job modal
     */
    const showJobModal = (job) => {
        elements.modalTitle.textContent = job.title;
        
        const modalContent = `
            <div class="modal-field">
                <h3 style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-lg);">
                    ${escapeHtml(job.company)}
                </h3>
            </div>

            <div class="modal-field">
                <div class="modal-label">Location</div>
                <div class="modal-value">${escapeHtml(job.location)}</div>
            </div>

            <div class="modal-field">
                <div class="modal-label">Salary</div>
                <div class="modal-value" style="color: var(--color-primary); font-weight: var(--font-weight-semibold);">
                    ${escapeHtml(job.salary)}
                </div>
            </div>

            <div class="modal-field">
                <div class="modal-label">Job Type</div>
                <div class="modal-value">
                    <span class="job-type ${job.type === 'Part-time' ? 'part-time' : ''}">
                        ${escapeHtml(job.type)}
                    </span>
                </div>
            </div>

            <div class="modal-field">
                <div class="modal-label">Posted</div>
                <div class="modal-value">${formatDate(job.postedDate)}</div>
            </div>

            <div class="modal-field">
                <div class="modal-label">Description</div>
                <div class="modal-value">${escapeHtml(job.description)}</div>
            </div>

            <div class="modal-field">
                <div class="modal-label">Requirements</div>
                <div class="job-tags" style="gap: var(--space-md);">
                    ${job.requirements.map(req => 
                        `<span class="job-tag">${escapeHtml(req)}</span>`
                    ).join('')}
                </div>
            </div>

            <div class="modal-field" style="margin-top: var(--space-xl); border-top: 1px solid var(--color-border); padding-top: var(--space-xl);">
                <button style="
                    width: 100%;
                    padding: var(--space-md) var(--space-lg);
                    background-color: var(--color-primary);
                    color: white;
                    border-radius: var(--radius-lg);
                    font-weight: var(--font-weight-semibold);
                    transition: background-color var(--transition-fast);
                    cursor: pointer;
                    font-size: var(--font-size-base);
                " 
                onmouseover="this.style.backgroundColor='var(--color-primary-dark)'"
                onmouseout="this.style.backgroundColor='var(--color-primary)'"
                onclick="alert('Apply functionality would be integrated with a backend service')">
                    Apply Now
                </button>
            </div>
        `;

        elements.modalBody.innerHTML = modalContent;
        elements.jobModal.showModal();
    };

    /**
     * Close job modal
     */
    const closeJobModal = () => {
        elements.jobModal.close();
    };

    /**
     * Format date
     */
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        }
        
        const daysAgo = Math.floor((today - date) / (1000 * 60 * 60 * 24));
        if (daysAgo < 30) {
            return `${daysAgo} day${daysAgo !== 1 ? 's' : ''} ago`;
        }
        
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    /**
     * Escape HTML to prevent XSS
     */
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };

    /**
     * Setup event listeners
     */
    const setupEventListeners = () => {
        // Search input
        elements.searchInput.addEventListener('input', (e) => {
            currentPage = 1;
            APP.applyFilters();
        });

        // Location filter
        elements.locationFilter.addEventListener('change', (e) => {
            currentPage = 1;
            APP.applyFilters();
        });

        // Company filter
        elements.companyFilter.addEventListener('change', (e) => {
            currentPage = 1;
            APP.applyFilters();
        });

        // Job type filters
        elements.jobTypeFilters.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                currentPage = 1;
                APP.applyFilters();
            });
        });

        // Sort select
        elements.sortSelect.addEventListener('change', (e) => {
            currentPage = 1;
            APP.applyFilters();
        });

        // Reset filters
        elements.resetFilters.addEventListener('click', () => {
            resetFilters();
            APP.applyFilters();
        });

        // Pagination buttons
        elements.prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderJobs(filteredJobs);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });

        elements.nextBtn.addEventListener('click', () => {
            const totalPages = Math.ceil(filteredJobs.length / ITEMS_PER_PAGE);
            if (currentPage < totalPages) {
                currentPage++;
                renderJobs(filteredJobs);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });

        // Retry button
        elements.retryButton.addEventListener('click', () => {
            APP.init();
        });

        // Modal close button
        elements.modalClose.addEventListener('click', closeJobModal);

        // Modal backdrop click
        elements.jobModal.addEventListener('click', (e) => {
            if (e.target === elements.jobModal) {
                closeJobModal();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeJobModal();
            }
        });
    };

    /**
     * Get paginated jobs
     */
    const getFilteredJobs = () => filteredJobs;

    /**
     * Set filtered jobs
     */
    const setFilteredJobs = (jobs) => {
        filteredJobs = jobs;
    };

    /**
     * Get current page
     */
    const getCurrentPage = () => currentPage;

    /**
     * Set current page
     */
    const setCurrentPage = (page) => {
        currentPage = page;
    };

    return {
        elements,
        renderJobs,
        showLoading,
        showError,
        hideError,
        getFilterValues,
        resetFilters,
        setupEventListeners,
        getFilteredJobs,
        setFilteredJobs,
        getCurrentPage,
        setCurrentPage,
        updateResultsCount,
        formatDate,
        escapeHtml,
        initTheme
    };
})();

/**
 * Main Application Module
 */
const APP = (() => {
    let allJobs = [];

    /**
     * Initialize the application
     */
    const init = async () => {
        try {
            // Initialize theme
            UI.initTheme();

            // Setup event listeners
            UI.setupEventListeners();

            // Show loading state
            UI.showLoading();

            // Simulate API delay for better UX
            await API.simulateDelay();

            // Fetch jobs
            allJobs = await API.fetchJobs();

            // Apply initial filters
            applyFilters();

        } catch (error) {
            console.error('Failed to initialize app:', error);
            UI.showError();
        }
    };

    /**
     * Apply filters and render jobs
     */
    const applyFilters = async () => {
        try {
            UI.showLoading();
            
            // Get filter values
            const filters = UI.getFilterValues();

            // Start with all jobs
            let jobs = [...allJobs];

            // Apply search
            jobs = API.searchJobs(jobs, filters.search);

            // Apply location filter
            jobs = API.filterByLocation(jobs, filters.location);

            // Apply company filter
            jobs = API.filterByCompany(jobs, filters.company);

            // Apply job type filter
            jobs = API.filterByType(jobs, filters.jobTypes);

            // Apply sorting
            jobs = API.sortJobs(jobs, filters.sortBy);

            // Store filtered jobs
            UI.setFilteredJobs(jobs);
            UI.setCurrentPage(1);

            // Simulate API delay
            await API.simulateDelay(300);

            // Render jobs
            UI.renderJobs(jobs);

        } catch (error) {
            console.error('Error applying filters:', error);
            UI.showError();
        }
    };

    /**
     * Public API
     */
    return {
        init,
        applyFilters
    };
})();

/**
 * Initialize app when DOM is ready
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', APP.init);
} else {
    APP.init();
}

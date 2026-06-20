/**
 * API Module - Handles all API calls and data fetching
 */
const API = (() => {
    const API_URL = 'assets/data/jobs.json';
    let cache = null;
    let loading = false;

    /**
     * Fetch jobs data from API
     */
    const fetchJobs = async () => {
        // Return cached data if available
        if (cache) {
            return Promise.resolve(cache);
        }

        if (loading) {
            return new Promise((resolve, reject) => {
                const checkCache = setInterval(() => {
                    if (cache) {
                        clearInterval(checkCache);
                        resolve(cache);
                    }
                }, 50);
            });
        }

        loading = true;
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            if (!data.success || !data.data) {
                throw new Error('Invalid API response format');
            }

            cache = data.data;
            loading = false;
            return data.data;
        } catch (error) {
            loading = false;
            console.error('Error fetching jobs:', error);
            throw error;
        }
    };

    /**
     * Search jobs by title or keywords
     */
    const searchJobs = (jobs, query) => {
        if (!query.trim()) return jobs;
        
        const lowerQuery = query.toLowerCase();
        return jobs.filter(job => 
            job.title.toLowerCase().includes(lowerQuery) ||
            job.company.toLowerCase().includes(lowerQuery) ||
            job.description.toLowerCase().includes(lowerQuery) ||
            job.requirements.some(req => req.toLowerCase().includes(lowerQuery))
        );
    };

    /**
     * Filter jobs by location
     */
    const filterByLocation = (jobs, location) => {
        if (!location) return jobs;
        return jobs.filter(job => job.location === location);
    };

    /**
     * Filter jobs by company
     */
    const filterByCompany = (jobs, company) => {
        if (!company) return jobs;
        return jobs.filter(job => job.company === company);
    };

    /**
     * Filter jobs by type
     */
    const filterByType = (jobs, types) => {
        if (!types || types.length === 0) return jobs;
        return jobs.filter(job => types.includes(job.type));
    };

    /**
     * Sort jobs
     */
    const sortJobs = (jobs, sortBy) => {
        const sorted = [...jobs];
        
        switch (sortBy) {
            case 'recent':
                return sorted.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
            
            case 'salary-high':
                return sorted.sort((a, b) => {
                    const salaryA = parseInt(b.salary.match(/\d+/)[0]);
                    const salaryB = parseInt(a.salary.match(/\d+/)[0]);
                    return salaryA - salaryB;
                });
            
            case 'salary-low':
                return sorted.sort((a, b) => {
                    const salaryA = parseInt(a.salary.match(/\d+/)[0]);
                    const salaryB = parseInt(b.salary.match(/\d+/)[0]);
                    return salaryA - salaryB;
                });
            
            default:
                return sorted;
        }
    };

    /**
     * Get unique locations
     */
    const getLocations = async () => {
        const jobs = await fetchJobs();
        const locations = [...new Set(jobs.map(job => job.location))];
        return locations.sort();
    };

    /**
     * Get unique companies
     */
    const getCompanies = async () => {
        const jobs = await fetchJobs();
        const companies = [...new Set(jobs.map(job => job.company))];
        return companies.sort();
    };

    /**
     * Simulate API delay (for realistic UX)
     */
    const simulateDelay = (ms = 500) => {
        return new Promise(resolve => setTimeout(resolve, ms));
    };

    return {
        fetchJobs,
        searchJobs,
        filterByLocation,
        filterByCompany,
        filterByType,
        sortJobs,
        getLocations,
        getCompanies,
        simulateDelay
    };
})();

# JobPortal - Technical Documentation

## 🏗️ Architecture Overview

### Module-Based Architecture

The application is built using the **Module Pattern** with three main modules:

```
┌─────────────────────────────────────┐
│      APP Module (app.js)            │
│  - Orchestrates workflow            │
│  - Manages initialization           │
│  - Applies filters and sorts        │
└────────────┬────────────────────────┘
             │
    ┌────────┴─────────┐
    │                  │
    ▼                  ▼
┌─────────┐      ┌──────────┐
│ API (api.js)  │ UI (ui.js)│
│ - Fetch data  │ - Render  │
│ - Filter      │ - Events  │
│ - Sort        │ - State   │
└─────────┘      └──────────┘
```

### Data Flow

```
User Interaction
    ↓
Event Listener (UI)
    ↓
applyFilters() (APP)
    ↓
API Methods (API)
    ↓
Filtered Results
    ↓
renderJobs() (UI)
    ↓
Updated DOM
```

## 📂 File Structure

```
jobportal/
├── index.html                          # Semantic HTML5 markup
│
├── assets/
│   ├── css/
│   │   ├── reset.css                   # CSS reset styles (70 lines)
│   │   ├── variables.css               # CSS custom properties (95 lines)
│   │   ├── styles.css                  # Main component styles (800+ lines)
│   │   └── responsive.css              # Responsive breakpoints (400+ lines)
│   │
│   ├── js/
│   │   ├── api.js                      # API module (120 lines)
│   │   ├── ui.js                       # UI module (450 lines)
│   │   └── app.js                      # Main app module (50 lines)
│   │
│   └── data/
│       └── jobs.json                   # Mock API data (200+ lines)
│
├── .gitignore                          # Git ignore patterns
├── package.json                        # Project metadata
├── README.md                           # User documentation
├── FEATURES.md                         # Feature list
└── TECHNICAL.md                        # This file
```

## 🔧 API Module (api.js)

### Functions

#### `fetchJobs()`
- **Purpose**: Fetch jobs from mock API
- **Returns**: Promise<Array>
- **Features**: Caching, error handling

```javascript
const jobs = await API.fetchJobs();
```

#### `searchJobs(jobs, query)`
- **Purpose**: Search jobs by title, company, description, requirements
- **Parameters**: 
  - `jobs`: Array of job objects
  - `query`: Search string
- **Returns**: Filtered array

#### `filterByLocation(jobs, location)`
- **Purpose**: Filter jobs by location
- **Parameters**: 
  - `jobs`: Array
  - `location`: String (location value)
- **Returns**: Filtered array

#### `filterByCompany(jobs, company)`
- **Purpose**: Filter jobs by company
- **Parameters**: 
  - `jobs`: Array
  - `company`: String (company name)
- **Returns**: Filtered array

#### `filterByType(jobs, types)`
- **Purpose**: Filter jobs by job type (Full-time/Part-time)
- **Parameters**: 
  - `jobs`: Array
  - `types`: Array of strings
- **Returns**: Filtered array

#### `sortJobs(jobs, sortBy)`
- **Purpose**: Sort jobs by different criteria
- **Parameters**: 
  - `jobs`: Array
  - `sortBy`: String ('recent', 'salary-high', 'salary-low')
- **Returns**: Sorted array

#### `getLocations()`
- **Purpose**: Get all unique locations
- **Returns**: Promise<Array>

#### `getCompanies()`
- **Purpose**: Get all unique companies
- **Returns**: Promise<Array>

#### `simulateDelay(ms)`
- **Purpose**: Simulate API delay for realistic UX
- **Parameters**: ms (milliseconds, default 500)
- **Returns**: Promise

## 🎨 UI Module (ui.js)

### State Management

```javascript
// Module maintains internal state
let currentPage = 1;
let filteredJobs = [];
const ITEMS_PER_PAGE = 6;
```

### Key Functions

#### `initTheme()`
- Initializes theme from localStorage
- Sets up theme toggle listener

#### `renderJobs(jobs)`
- Renders job cards
- Handles pagination
- Updates results count

#### `createJobCardHTML(job)`
- Creates HTML for single job card
- XSS-safe HTML generation

#### `showLoading()`
- Displays skeleton loaders
- Creates 3 loading placeholders

#### `showError()`
- Displays error message
- Shows retry button

#### `showJobModal(job)`
- Opens modal with job details
- Full job information
- Apply button

#### `getFilterValues()`
- Collects all filter values
- Returns filter state object

#### `resetFilters()`
- Clears all filters
- Resets current page

#### `setupEventListeners()`
- Attaches all event handlers
- Keyboard shortcuts (Escape to close modal)
- Debounced input handling

### DOM Elements Object

```javascript
const elements = {
    jobsContainer: document.getElementById('jobsContainer'),
    searchInput: document.getElementById('searchInput'),
    locationFilter: document.getElementById('locationFilter'),
    companyFilter: document.getElementById('companyFilter'),
    jobTypeFilters: document.querySelectorAll('.job-type-filter'),
    sortSelect: document.getElementById('sortSelect'),
    // ... more elements
};
```

## 🚀 APP Module (app.js)

### Initialization Flow

```javascript
APP.init()
  ├─ UI.initTheme()
  ├─ UI.setupEventListeners()
  ├─ UI.showLoading()
  ├─ API.simulateDelay()
  ├─ API.fetchJobs()
  └─ APP.applyFilters()
```

### Filter Application Flow

```javascript
APP.applyFilters()
  ├─ UI.showLoading()
  ├─ UI.getFilterValues()
  ├─ API.searchJobs()
  ├─ API.filterByLocation()
  ├─ API.filterByCompany()
  ├─ API.filterByType()
  ├─ API.sortJobs()
  ├─ UI.setFilteredJobs()
  ├─ API.simulateDelay()
  └─ UI.renderJobs()
```

## 🎯 CSS Architecture

### CSS Layers

1. **reset.css**: Global reset
2. **variables.css**: Custom properties, themes
3. **styles.css**: Component styles
4. **responsive.css**: Media queries

### CSS Custom Properties

```css
/* Colors */
--color-primary: #6366f1;
--color-bg: #ffffff;
--color-text: #1f2937;
--color-border: #e5e7eb;

/* Typography */
--font-family: 'Inter', sans-serif;
--font-size-base: 1rem;
--font-weight-semibold: 600;

/* Spacing */
--space-md: 1rem;
--space-lg: 1.5rem;

/* Radius & Transitions */
--radius-lg: 0.75rem;
--transition-base: 250ms;

/* Dark Mode */
[data-theme="dark"] {
    --color-primary: #818cf8;
    --color-bg: #111827;
    /* ... */
}
```

### Responsive Breakpoints

```css
/* Tablets: 768px and down */
@media (max-width: 768px) {
    .layout { grid-template-columns: 1fr; }
    .sidebar { order: 2; }
}

/* Mobile: 480px and down */
@media (max-width: 480px) {
    :root { font-size: 14px; }
    .jobs-grid { grid-template-columns: 1fr; }
}

/* Large: 1200px and up */
@media (min-width: 1200px) {
    .jobs-grid { grid-template-columns: repeat(2, 1fr); }
}
```

## 🔐 Security Features

### XSS Prevention
```javascript
const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};
```

### Content Security
- No inline JavaScript
- No innerHTML with user input
- HTML escaping for all user-facing content

## ♿ Accessibility Features

### WCAG 2.1 AA Compliance

1. **Semantic HTML**
   - Proper heading hierarchy
   - Landmark elements (`<header>`, `<main>`, `<footer>`)
   - Article elements for job listings

2. **ARIA Attributes**
   - `aria-label`: Button labels
   - `aria-live`: Dynamic updates
   - `aria-labelledby`: Modal titles
   - `aria-hidden`: Decorative elements

3. **Keyboard Navigation**
   - Tab through interactive elements
   - Enter/Space for buttons
   - Escape to close modal

4. **Focus Management**
   - Visible focus styles
   - Focus trap in modal
   - Auto-focus in forms

5. **Color Contrast**
   - Text: 4.5:1 (AAA)
   - UI Components: 3:1 (AA)

6. **Motion**
   - Respects `prefers-reduced-motion`
   - Removes animations for users who prefer it

## 📊 Data Structures

### Job Object
```javascript
{
    id: 1,
    title: "Senior Frontend Developer",
    company: "Tech Innovators Inc.",
    location: "San Francisco, CA",
    salary: "$120,000 - $150,000",
    type: "Full-time",
    description: "We're looking for...",
    postedDate: "2024-06-18",
    requirements: ["React", "JavaScript", "CSS3", "Git"]
}
```

### Filter State
```javascript
{
    search: "developer",
    location: "San Francisco, CA",
    company: "Tech Innovators Inc.",
    jobTypes: ["Full-time", "Part-time"],
    sortBy: "recent"
}
```

## 🧪 Testing Checklist

### Functionality
- [x] Search filtering works
- [x] Location filter works
- [x] Company filter works
- [x] Job type filter works
- [x] Sorting works (recent, salary)
- [x] Pagination works
- [x] Modal opens and closes
- [x] Reset filters works
- [x] Dark mode toggles

### Responsiveness
- [x] Mobile (320px)
- [x] Tablet (768px)
- [x] Desktop (1200px)
- [x] Large (1600px)

### Accessibility
- [x] Keyboard navigation
- [x] Screen reader labels
- [x] Color contrast
- [x] Focus management
- [x] Reduced motion

### Performance
- [x] Load time < 2s
- [x] Smooth animations
- [x] No layout shift
- [x] Minimal reflows

## 🚀 Optimization Tips

### Performance Improvements
```javascript
// Debounce search input
const debounce = (fn, delay) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), delay);
    };
};
```

### Caching
```javascript
// Already implemented in API module
let cache = null;
if (cache) return Promise.resolve(cache);
```

### Lazy Loading
```javascript
// Can be added for image optimization
const images = document.querySelectorAll('[data-src]');
const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Load image
        }
    });
});
```

## 📦 Dependencies

**No external dependencies!** Pure vanilla JavaScript and HTML/CSS.

Optional dev dependency:
- `http-server`: For local development server

## 🔄 Version Control Workflow

```bash
# Initial setup
git init
git add .
git commit -m "Initial commit: Job Portal application"

# Feature branch
git checkout -b feature/advanced-filters
git add .
git commit -m "feat: Add salary range filter"
git push origin feature/advanced-filters

# Pull request and merge to main
```

## 📝 Code Standards

- **Naming**: camelCase for variables, kebab-case for CSS classes
- **Functions**: Single responsibility principle
- **Comments**: JSDoc style for functions
- **Formatting**: 4-space indentation
- **Error Handling**: Try-catch for async operations
- **Variable Declaration**: const/let (no var)

## 🎓 Learning Resources

- **Architecture**: Module Pattern, IIFE
- **DOM APIs**: querySelector, addEventListener, innerHTML
- **Async**: Promises, async/await
- **CSS**: Grid, Flexbox, Custom Properties, Media Queries
- **Accessibility**: WCAG, ARIA, Semantic HTML
- **Git**: Branching, Commits, Pull Requests

## 🔮 Future Enhancements

1. **Backend Integration**
   - Replace JSON with real API endpoint
   - Add authentication
   - Implement job applications

2. **Advanced Features**
   - Salary range slider
   - Experience level filter
   - Remote work filter
   - Multi-select skills filter

3. **User Features**
   - Save favorite jobs
   - Track applications
   - User profile/dashboard
   - Email notifications

4. **Performance**
   - Code splitting
   - Service workers
   - Image optimization
   - Database indexing

## 📞 Support & Contribution

For detailed information about contributing, see README.md

---

**Last Updated**: June 2024

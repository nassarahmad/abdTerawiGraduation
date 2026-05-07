/**
 * Router Module - Hash-based routing
 * Graduation VIP Website
 * 
 * Routes:
 * - #/ - Landing page (subdomain creation)
 * - #/{subdomain} - Graduate's public page
 * - #/{subdomain}/dashboard - Graduate's private dashboard
 * - #/{subdomain}/setup - Initial setup wizard
 */

const Router = (function() {
    'use strict';
    
    let currentRoute = '';
    let routeChangeCallbacks = [];
    let parsedRoute = null;
    
    /**
     * Initialize the router
     * Sets up hashchange listener and handles initial route
     */
    function init() {
        // Listen to hash changes
        window.addEventListener('hashchange', handleRouteChange);
        
        // Handle initial route
        handleRouteChange();
    }
    
    /**
     * Handle route changes
     * Parses the hash and notifies callbacks
     */
    function handleRouteChange() {
        const hash = window.location.hash.slice(1) || '/';
        currentRoute = hash;
        
        // Parse the route
        parsedRoute = parseRoute(hash);
        
        // Notify all callbacks with parsed route
        routeChangeCallbacks.forEach(callback => {
            try {
                callback(parsedRoute);
            } catch (error) {
                console.error('خطأ في معالج التوجيه:', error);
            }
        });
        
        // Route to appropriate template
        routeToTemplate(parsedRoute);
    }
    
    /**
     * Parse route string into structured object
     * @param {string} route - The route string (e.g., "/ahmad2024/dashboard")
     * @returns {Object} Parsed route object
     */
    function parseRoute(route) {
        // Remove leading slash and split
        const parts = route.replace(/^\//, '').split('/').filter(p => p);
        
        if (parts.length === 0) {
            // Landing page - subdomain creation
            return {
                type: 'landing',
                subdomain: null,
                page: null,
                raw: route
            };
        }
        
        const subdomain = parts[0];
        const page = parts[1] || 'main';
        
        // Determine route type
        let type = 'graduate-page';
        if (page === 'dashboard') {
            type = 'dashboard';
        } else if (page === 'setup') {
            type = 'setup';
        }
        
        return {
            type: type,
            subdomain: subdomain,
            page: page,
            raw: route
        };
    }
    
    /**
     * Route to appropriate template based on parsed route
     * @param {Object} route - Parsed route object
     */
    function routeToTemplate(route) {
        const appContainer = document.getElementById('app');
        if (!appContainer) {
            console.error('عنصر التطبيق #app غير موجود');
            return;
        }
        
        // Clear loading screen if present
        const loadingScreen = appContainer.querySelector('.loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
        
        switch (route.type) {
            case 'landing':
                renderLandingPage(appContainer);
                break;
                
            case 'setup':
                renderSetupPage(appContainer, route.subdomain);
                break;
                
            case 'dashboard':
                renderDashboard(appContainer, route.subdomain);
                break;
                
            case 'graduate-page':
                renderGraduatePage(appContainer, route.subdomain);
                break;
                
            default:
                renderNotFound(appContainer);
        }
    }
    
    /**
     * Render landing page (subdomain creation)
     * @param {HTMLElement} container - App container element
     */
    function renderLandingPage(container) {
        container.innerHTML = `
            <div class="landing-page">
                <div class="container">
                    <div class="landing-content">
                        <h1 class="landing-title">مرحباً بك في موقع التخرج VIP</h1>
                        <p class="landing-subtitle">احتفل بتخرجك بطريقة مميزة</p>
                        <div class="landing-actions">
                            <button class="btn btn-primary" onclick="Router.navigate('/setup')">
                                إنشاء موقع جديد
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * Render setup wizard page
     * @param {HTMLElement} container - App container element
     * @param {string} subdomain - Subdomain (if pre-filled)
     */
    function renderSetupPage(container, subdomain) {
        // This will be implemented in task 18.1
        // For now, show placeholder
        container.innerHTML = `
            <div class="setup-page">
                <div class="container">
                    <h1>معالج الإعداد الأولي</h1>
                    <p>جاري التطوير...</p>
                    <p>النطاق الفرعي: ${subdomain || 'جديد'}</p>
                </div>
            </div>
        `;
    }
    
    /**
     * Render graduate's dashboard
     * @param {HTMLElement} container - App container element
     * @param {string} subdomain - Graduate's subdomain
     */
    function renderDashboard(container, subdomain) {
        // This will be implemented in task 15.1
        // For now, check if site exists and show placeholder
        if (typeof Storage !== 'undefined' && Storage.siteExists) {
            const exists = Storage.siteExists(subdomain);
            if (!exists) {
                renderNotFound(container, `الموقع "${subdomain}" غير موجود`);
                return;
            }
        }
        
        container.innerHTML = `
            <div class="dashboard-page">
                <div class="container">
                    <h1>لوحة تحكم ${subdomain}</h1>
                    <p>جاري التطوير...</p>
                    <button class="btn btn-secondary" onclick="Router.navigate('/${subdomain}')">
                        عرض الصفحة العامة
                    </button>
                </div>
            </div>
        `;
    }
    
    /**
     * Render graduate's public page
     * @param {HTMLElement} container - App container element
     * @param {string} subdomain - Graduate's subdomain
     */
    function renderGraduatePage(container, subdomain) {
        // This will be implemented in tasks 11.1, 12.1, 13.1
        // For now, check if site exists and show placeholder
        if (typeof Storage !== 'undefined' && Storage.siteExists) {
            const exists = Storage.siteExists(subdomain);
            if (!exists) {
                renderNotFound(container, `الموقع "${subdomain}" غير موجود`);
                return;
            }
            
            // Load site data
            const siteData = Storage.loadSite(subdomain);
            if (siteData && siteData.success) {
                container.innerHTML = `
                    <div class="graduate-page">
                        <div class="container">
                            <h1>صفحة ${siteData.data.graduateData?.name || subdomain}</h1>
                            <p>القالب: ${siteData.data.template || 'غير محدد'}</p>
                            <p>جاري التطوير...</p>
                            <button class="btn btn-secondary" onclick="Router.navigate('/${subdomain}/dashboard')">
                                لوحة التحكم
                            </button>
                        </div>
                    </div>
                `;
                return;
            }
        }
        
        // Fallback if Storage module not available yet
        container.innerHTML = `
            <div class="graduate-page">
                <div class="container">
                    <h1>صفحة ${subdomain}</h1>
                    <p>جاري التطوير...</p>
                </div>
            </div>
        `;
    }
    
    /**
     * Render 404 not found page
     * @param {HTMLElement} container - App container element
     * @param {string} message - Optional custom message
     */
    function renderNotFound(container, message) {
        container.innerHTML = `
            <div class="not-found-page">
                <div class="container">
                    <h1>404 - الصفحة غير موجودة</h1>
                    <p>${message || 'عذراً، الصفحة التي تبحث عنها غير موجودة'}</p>
                    <button class="btn btn-primary" onclick="Router.navigate('/')">
                        العودة للصفحة الرئيسية
                    </button>
                </div>
            </div>
        `;
    }
    
    /**
     * Navigate to a new route
     * @param {string} route - Route to navigate to (e.g., "/ahmad2024/dashboard")
     */
    function navigate(route) {
        // Ensure route starts with /
        if (!route.startsWith('/')) {
            route = '/' + route;
        }
        window.location.hash = route;
    }
    
    /**
     * Get current route string
     * @returns {string} Current route
     */
    function getCurrentRoute() {
        return currentRoute;
    }
    
    /**
     * Get parsed route object
     * @returns {Object} Parsed route object
     */
    function getParsedRoute() {
        return parsedRoute;
    }
    
    /**
     * Register callback for route changes
     * @param {Function} callback - Callback function to call on route change
     */
    function onRouteChange(callback) {
        if (typeof callback === 'function') {
            routeChangeCallbacks.push(callback);
        }
    }
    
    /**
     * Remove route change callback
     * @param {Function} callback - Callback function to remove
     */
    function offRouteChange(callback) {
        const index = routeChangeCallbacks.indexOf(callback);
        if (index > -1) {
            routeChangeCallbacks.splice(index, 1);
        }
    }
    
    // Public API
    return {
        init,
        navigate,
        getCurrentRoute,
        getParsedRoute,
        onRouteChange,
        offRouteChange,
        parseRoute // Exposed for testing
    };
})();

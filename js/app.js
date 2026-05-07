/**
 * Application Entry Point - نقطة دخول التطبيق
 * Graduation VIP Website
 * Requirements: جميع المتطلبات
 */

(function() {
    'use strict';
    
    /**
     * تهيئة التطبيق
     */
    function initializeApp() {
        console.log('🎓 تطبيق موقع التخرج VIP - بدء التهيئة');
        
        // تهيئة مدير الحالة
        if (typeof StateManager !== 'undefined') {
            const stateResult = StateManager.init();
            if (stateResult.success) {
                console.log('✓ تم تهيئة مدير الحالة');
            }
        }
        
        // تهيئة Router
        if (typeof Router !== 'undefined') {
            Router.init();
            console.log('✓ تم تهيئة نظام التوجيه');
            
            // الاستماع لتغييرات المسار
            Router.onRouteChange(handleRouteChange);
        }
        
        // إخفاء شاشة التحميل
        hideLoadingScreen();
        
        console.log('✓ تم تهيئة التطبيق بنجاح');
    }
    
    /**
     * معالجة تغيير المسار
     * @param {Object} route - المسار المحلل
     */
    function handleRouteChange(route) {
        console.log('📍 تغيير المسار:', route);
        
        const appContainer = document.getElementById('app');
        if (!appContainer) {
            console.error('❌ عنصر التطبيق #app غير موجود');
            return;
        }
        
        // معالجة أنواع المسارات المختلفة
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
     * عرض الصفحة الرئيسية
     * @param {HTMLElement} container - العنصر الحاوي
     */
    function renderLandingPage(container) {
        container.innerHTML = `
            <div class="landing-page">
                <div class="container">
                    <div class="landing-content">
                        <div class="landing-hero">
                            <h1 class="landing-title">🎓 موقع التخرج VIP</h1>
                            <p class="landing-subtitle">احتفل بتخرجك بطريقة مميزة واحترافية</p>
                        </div>
                        
                        <div class="landing-features">
                            <div class="feature-card">
                                <div class="feature-icon">⭐</div>
                                <h3>صفحة VIP</h3>
                                <p>صفحة احترافية مع عد تنازلي ورسائل الأصدقاء</p>
                            </div>
                            <div class="feature-card">
                                <div class="feature-icon">📖</div>
                                <h3>كتاب الذكريات</h3>
                                <p>كتاب رقمي أنيق لجمع ذكريات الأصدقاء</p>
                            </div>
                            <div class="feature-card">
                                <div class="feature-icon">🎯</div>
                                <h3>صفحة التحدي</h3>
                                <p>أسئلة تفاعلية لمعرفة آراء الأصدقاء</p>
                            </div>
                        </div>
                        
                        <div class="landing-actions">
                            <button class="btn btn-primary btn-large" onclick="Router.navigate('/setup')">
                                إنشاء موقعي الآن
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * عرض صفحة الإعداد
     * @param {HTMLElement} container - العنصر الحاوي
     * @param {string} subdomain - النطاق الفرعي (اختياري)
     */
    function renderSetupPage(container, subdomain) {
        // سيتم تنفيذ هذا في المهمة 18.1
        container.innerHTML = `
            <div class="setup-page">
                <div class="container">
                    <h1 class="setup-title">معالج الإعداد الأولي</h1>
                    <p class="setup-subtitle">أنشئ موقع تخرجك في خطوات بسيطة</p>
                    
                    <div class="setup-placeholder">
                        <p>⚠️ معالج الإعداد قيد التطوير</p>
                        <p>يمكنك إنشاء موقع تجريبي للاختبار:</p>
                        <button class="btn btn-primary" onclick="createTestSite()">
                            إنشاء موقع تجريبي
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * عرض لوحة التحكم
     * @param {HTMLElement} container - العنصر الحاوي
     * @param {string} subdomain - النطاق الفرعي
     */
    function renderDashboard(container, subdomain) {
        // التحقق من وجود الموقع
        if (typeof Storage === 'undefined' || !Storage.siteExists(subdomain)) {
            renderNotFound(container, `الموقع "${subdomain}" غير موجود`);
            return;
        }
        
        // تحميل بيانات الموقع
        const result = Storage.loadSite(subdomain);
        if (!result.success || !result.data) {
            renderNotFound(container, 'فشل تحميل بيانات الموقع');
            return;
        }
        
        // عرض لوحة التحكم
        if (typeof Dashboard !== 'undefined') {
            Dashboard.render(result.data, container);
        } else {
            container.innerHTML = '<p>وحدة لوحة التحكم غير متوفرة</p>';
        }
    }
    
    /**
     * عرض صفحة الخريج
     * @param {HTMLElement} container - العنصر الحاوي
     * @param {string} subdomain - النطاق الفرعي
     */
    function renderGraduatePage(container, subdomain) {
        // التحقق من وجود الموقع
        if (typeof Storage === 'undefined' || !Storage.siteExists(subdomain)) {
            renderNotFound(container, `الموقع "${subdomain}" غير موجود`);
            return;
        }
        
        // تحميل بيانات الموقع
        const result = Storage.loadSite(subdomain);
        if (!result.success || !result.data) {
            renderNotFound(container, 'فشل تحميل بيانات الموقع');
            return;
        }
        
        const siteData = result.data;
        
        // زيادة عداد الزوار
        if (typeof StateManager !== 'undefined') {
            StateManager.incrementVisitorCount(subdomain);
        }
        
        // عرض القالب المناسب
        switch (siteData.template) {
            case 'vip-page':
                if (typeof VIPPage !== 'undefined') {
                    VIPPage.render(siteData, container);
                } else {
                    container.innerHTML = '<p>قالب VIP غير متوفر</p>';
                }
                break;
                
            case 'memory-book':
                if (typeof MemoryBook !== 'undefined') {
                    MemoryBook.render(siteData, container);
                } else {
                    container.innerHTML = '<p>قالب كتاب الذكريات غير متوفر</p>';
                }
                break;
                
            case 'challenge-page':
                if (typeof ChallengePage !== 'undefined') {
                    ChallengePage.render(siteData, container);
                } else {
                    container.innerHTML = '<p>قالب صفحة التحدي غير متوفر</p>';
                }
                break;
                
            default:
                renderNotFound(container, 'قالب غير معروف');
        }
    }
    
    /**
     * عرض صفحة 404
     * @param {HTMLElement} container - العنصر الحاوي
     * @param {string} message - رسالة مخصصة
     */
    function renderNotFound(container, message) {
        container.innerHTML = `
            <div class="not-found-page">
                <div class="container">
                    <div class="not-found-content">
                        <h1 class="not-found-title">404</h1>
                        <p class="not-found-message">${message || 'عذراً، الصفحة التي تبحث عنها غير موجودة'}</p>
                        <button class="btn btn-primary" onclick="Router.navigate('/')">
                            العودة للصفحة الرئيسية
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    /**
     * إخفاء شاشة التحميل
     */
    function hideLoadingScreen() {
        const loadingScreen = document.querySelector('.loading-screen');
        if (loadingScreen) {
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 300);
            }, 500);
        }
    }
    
    /**
     * إنشاء موقع تجريبي للاختبار
     */
    window.createTestSite = function() {
        if (typeof Storage === 'undefined') {
            alert('وحدة التخزين غير متوفرة');
            return;
        }
        
        const subdomain = 'test' + Date.now();
        const testSite = {
            subdomain: subdomain,
            template: 'vip-page',
            graduateData: {
                name: 'أحمد محمد',
                photo: null,
                welcomeMessage: 'مرحباً بكم في حفل تخرجي! أتمنى أن تشاركوني هذه اللحظة السعيدة.',
                graduationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // بعد 30 يوم
                successQuote: 'النهاية مجرد بداية جديدة',
                universityPhotos: [],
                backgroundMusic: null
            },
            messages: [
                {
                    id: 'msg_1',
                    text: 'مبروك التخرج يا بطل! أتمنى لك مستقبلاً مشرقاً',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                    type: 'guest-message'
                },
                {
                    id: 'msg_2',
                    text: 'ألف مبروك! كنت دائماً تستحق الأفضل',
                    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
                    type: 'guest-message'
                }
            ],
            challengeResponses: [],
            visitorCount: 0
        };
        
        const result = Storage.saveSite(subdomain, testSite);
        
        if (result.success) {
            alert(`تم إنشاء موقع تجريبي: ${subdomain}`);
            Router.navigate(`/${subdomain}`);
        } else {
            alert('فشل إنشاء الموقع: ' + result.error);
        }
    };
    
    // معالجة الأخطاء العامة
    window.addEventListener('error', function(event) {
        console.error('❌ خطأ في التطبيق:', event.error);
    });
    
    // معالجة الأخطاء غير المعالجة في Promises
    window.addEventListener('unhandledrejection', function(event) {
        console.error('❌ خطأ غير معالج في Promise:', event.reason);
    });
    
    // بدء التطبيق عند تحميل DOM
    document.addEventListener('DOMContentLoaded', initializeApp);
})();

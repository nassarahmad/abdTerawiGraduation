/**
 * State Manager - إدارة حالة التطبيق
 * Graduation VIP Website
 * Requirements: 2.2, 2.4
 */

const StateManager = (function() {
    'use strict';
    
    // الحالة الحالية للتطبيق
    let state = {
        currentSubdomain: null,
        currentTemplate: null,
        siteData: null,
        isOwner: false,
        sessionId: null,
        musicPlaying: false,
        currentPage: 0,
        initialized: false
    };
    
    // المشتركون في تحديثات الحالة
    let subscribers = [];
    
    /**
     * تهيئة مدير الحالة
     * @returns {Object} { success: boolean, error?: string }
     */
    function init() {
        // توليد معرف جلسة فريد
        state.sessionId = generateSessionId();
        state.initialized = true;
        
        // حفظ معرف الجلسة في sessionStorage
        try {
            sessionStorage.setItem('graduation_session_id', state.sessionId);
        } catch (error) {
            console.warn('فشل حفظ معرف الجلسة:', error);
        }
        
        return { success: true };
    }
    
    /**
     * توليد معرف جلسة فريد (UUID v4 مبسط)
     * @returns {string} معرف الجلسة
     */
    function generateSessionId() {
        // محاولة استرجاع معرف جلسة موجود
        try {
            const existingId = sessionStorage.getItem('graduation_session_id');
            if (existingId) {
                return existingId;
            }
        } catch (error) {
            console.warn('فشل استرجاع معرف الجلسة:', error);
        }
        
        // توليد معرف جديد
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
    
    /**
     * تحميل موقع
     * @param {string} subdomain - النطاق الفرعي
     * @returns {Object} { success: boolean, data?: Object, error?: string }
     */
    function loadSite(subdomain) {
        if (!subdomain) {
            return {
                success: false,
                error: 'النطاق الفرعي مطلوب'
            };
        }
        
        // تحميل البيانات من Storage
        if (typeof Storage === 'undefined') {
            return {
                success: false,
                error: 'وحدة التخزين غير متوفرة'
            };
        }
        
        const result = Storage.loadSite(subdomain);
        
        if (result.success && result.data) {
            // تحديث الحالة
            state.currentSubdomain = subdomain;
            state.siteData = result.data;
            state.currentTemplate = result.data.template;
            
            // إشعار المشتركين
            notifySubscribers();
            
            return {
                success: true,
                data: result.data
            };
        }
        
        return result;
    }
    
    /**
     * الحصول على الموقع الحالي
     * @returns {Object|null} بيانات الموقع أو null
     */
    function getCurrentSite() {
        return state.siteData;
    }
    
    /**
     * تحديث بيانات الموقع
     * @param {Object} updates - التحديثات
     * @returns {Object} { success: boolean, error?: string }
     */
    function updateSite(updates) {
        if (!state.currentSubdomain || !state.siteData) {
            return {
                success: false,
                error: 'لا يوجد موقع محمل'
            };
        }
        
        // دمج التحديثات
        state.siteData = {
            ...state.siteData,
            ...updates
        };
        
        // حفظ في Storage
        if (typeof Storage !== 'undefined') {
            const result = Storage.saveSite(state.currentSubdomain, state.siteData);
            
            if (result.success) {
                // إشعار المشتركين
                notifySubscribers();
                return { success: true };
            }
            
            return result;
        }
        
        return {
            success: false,
            error: 'وحدة التخزين غير متوفرة'
        };
    }
    
    /**
     * إضافة رسالة
     * @param {Object} message - الرسالة
     * @returns {Object} { success: boolean, error?: string }
     */
    function addMessage(message) {
        if (!state.currentSubdomain) {
            return {
                success: false,
                error: 'لا يوجد موقع محمل'
            };
        }
        
        if (typeof Storage !== 'undefined') {
            const result = Storage.saveMessage(state.currentSubdomain, message);
            
            if (result.success) {
                // إعادة تحميل بيانات الموقع
                loadSite(state.currentSubdomain);
                return { success: true };
            }
            
            return result;
        }
        
        return {
            success: false,
            error: 'وحدة التخزين غير متوفرة'
        };
    }
    
    /**
     * إضافة رد تحدي
     * @param {Object} response - الرد
     * @returns {Object} { success: boolean, error?: string }
     */
    function addChallengeResponse(response) {
        if (!state.currentSubdomain || !state.siteData) {
            return {
                success: false,
                error: 'لا يوجد موقع محمل'
            };
        }
        
        // إضافة الرد إلى المصفوفة
        if (!state.siteData.challengeResponses) {
            state.siteData.challengeResponses = [];
        }
        
        state.siteData.challengeResponses.push(response);
        
        // حفظ التحديثات
        return updateSite(state.siteData);
    }
    
    /**
     * الاشتراك في تحديثات الحالة
     * @param {Function} callback - دالة الاستدعاء
     * @returns {Function} دالة إلغاء الاشتراك
     */
    function subscribe(callback) {
        if (typeof callback !== 'function') {
            return () => {};
        }
        
        subscribers.push(callback);
        
        // إرجاع دالة لإلغاء الاشتراك
        return () => {
            const index = subscribers.indexOf(callback);
            if (index > -1) {
                subscribers.splice(index, 1);
            }
        };
    }
    
    /**
     * إشعار جميع المشتركين بتحديث الحالة
     */
    function notifySubscribers() {
        subscribers.forEach(callback => {
            try {
                callback(state);
            } catch (error) {
                console.error('خطأ في مشترك الحالة:', error);
            }
        });
    }
    
    /**
     * الحصول على الحالة الكاملة
     * @returns {Object} الحالة
     */
    function getState() {
        return { ...state };
    }
    
    /**
     * تعيين قيمة في الحالة
     * @param {string} key - المفتاح
     * @param {*} value - القيمة
     */
    function setState(key, value) {
        if (state.hasOwnProperty(key)) {
            state[key] = value;
            notifySubscribers();
        }
    }
    
    /**
     * زيادة عداد الزوار
     * @param {string} subdomain - النطاق الفرعي
     * @returns {Object} { success: boolean, error?: string }
     */
    function incrementVisitorCount(subdomain) {
        if (typeof Storage === 'undefined') {
            return {
                success: false,
                error: 'وحدة التخزين غير متوفرة'
            };
        }
        
        return Storage.incrementVisitorCount(subdomain);
    }
    
    /**
     * إعادة تعيين الحالة
     */
    function reset() {
        state = {
            currentSubdomain: null,
            currentTemplate: null,
            siteData: null,
            isOwner: false,
            sessionId: state.sessionId, // الحفاظ على معرف الجلسة
            musicPlaying: false,
            currentPage: 0,
            initialized: state.initialized
        };
        
        notifySubscribers();
    }
    
    // واجهة برمجية عامة
    return {
        init,
        loadSite,
        getCurrentSite,
        updateSite,
        addMessage,
        addChallengeResponse,
        subscribe,
        getState,
        setState,
        incrementVisitorCount,
        reset
    };
})();

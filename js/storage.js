/**
 * Storage Module - localStorage abstraction
 * Graduation VIP Website
 * 
 * Provides a complete API for managing graduation sites data in localStorage
 * with error handling for quota exceeded and storage unavailability.
 */

const Storage = (function() {
    'use strict';
    
    const STORAGE_KEY = 'graduation_vip_sites';
    const MAX_STORAGE_SIZE = 5 * 1024 * 1024; // 5MB warning threshold
    
    /**
     * Check if localStorage is available
     * @returns {Object} { available: boolean, error: string|null }
     */
    function checkStorageAvailability() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return { available: true, error: null };
        } catch (e) {
            return {
                available: false,
                error: 'التخزين المحلي غير متاح. قد تكون في وضع التصفح الخاص.'
            };
        }
    }
    
    /**
     * Load all sites data from localStorage
     * @returns {Object} { success: boolean, data: Object|null, error: string|null }
     */
    function loadAllSites() {
        const availability = checkStorageAvailability();
        if (!availability.available) {
            return {
                success: false,
                data: null,
                error: availability.error
            };
        }
        
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) {
                return {
                    success: true,
                    data: { sites: {} },
                    error: null
                };
            }
            
            const parsed = JSON.parse(data);
            return {
                success: true,
                data: parsed,
                error: null
            };
        } catch (e) {
            return {
                success: false,
                data: null,
                error: 'البيانات المحفوظة تالفة. يرجى مسح البيانات والمحاولة مرة أخرى.'
            };
        }
    }
    
    /**
     * Save all sites data to localStorage
     * @param {Object} allData - Complete sites data object
     * @returns {Object} { success: boolean, error: string|null }
     */
    function saveAllSites(allData) {
        const availability = checkStorageAvailability();
        if (!availability.available) {
            return {
                success: false,
                error: availability.error
            };
        }
        
        try {
            const serialized = JSON.stringify(allData);
            
            // Check estimated size
            const estimatedSize = new Blob([serialized]).size;
            if (estimatedSize > MAX_STORAGE_SIZE) {
                return {
                    success: false,
                    error: 'البيانات كبيرة جداً. يرجى تقليل حجم الصور أو عدد الرسائل.'
                };
            }
            
            localStorage.setItem(STORAGE_KEY, serialized);
            return {
                success: true,
                error: null
            };
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                return {
                    success: false,
                    error: 'مساحة التخزين ممتلئة. يرجى حذف بعض البيانات أو استخدام صور أصغر.'
                };
            }
            
            return {
                success: false,
                error: 'حدث خطأ في حفظ البيانات. يرجى المحاولة مرة أخرى.'
            };
        }
    }
    
    /**
     * Save or update a site
     * @param {string} subdomain - Site subdomain
     * @param {Object} siteData - Site data object
     * @returns {Object} { success: boolean, error: string|null }
     */
    function saveSite(subdomain, siteData) {
        if (!subdomain || typeof subdomain !== 'string') {
            return {
                success: false,
                error: 'النطاق الفرعي غير صالح'
            };
        }
        
        if (!siteData || typeof siteData !== 'object') {
            return {
                success: false,
                error: 'بيانات الموقع غير صالحة'
            };
        }
        
        const loadResult = loadAllSites();
        if (!loadResult.success) {
            return {
                success: false,
                error: loadResult.error
            };
        }
        
        const allData = loadResult.data;
        const now = new Date().toISOString();
        
        // Check if site exists to determine if this is an update
        const isUpdate = allData.sites[subdomain] !== undefined;
        
        // Prepare site data with timestamps
        const siteToSave = {
            ...siteData,
            subdomain: subdomain,
            createdAt: isUpdate ? allData.sites[subdomain].createdAt : now,
            updatedAt: now
        };
        
        // Ensure required fields exist
        if (!siteToSave.messages) {
            siteToSave.messages = [];
        }
        if (!siteToSave.challengeResponses) {
            siteToSave.challengeResponses = [];
        }
        if (siteToSave.visitorCount === undefined) {
            siteToSave.visitorCount = 0;
        }
        
        allData.sites[subdomain] = siteToSave;
        
        return saveAllSites(allData);
    }
    
    /**
     * Load a site by subdomain
     * @param {string} subdomain - Site subdomain
     * @returns {Object} { success: boolean, data: Object|null, error: string|null }
     */
    function loadSite(subdomain) {
        if (!subdomain || typeof subdomain !== 'string') {
            return {
                success: false,
                data: null,
                error: 'النطاق الفرعي غير صالح'
            };
        }
        
        const loadResult = loadAllSites();
        if (!loadResult.success) {
            return {
                success: false,
                data: null,
                error: loadResult.error
            };
        }
        
        const allData = loadResult.data;
        const site = allData.sites[subdomain];
        
        if (!site) {
            return {
                success: true,
                data: null,
                error: null
            };
        }
        
        return {
            success: true,
            data: site,
            error: null
        };
    }
    
    /**
     * Delete a site
     * @param {string} subdomain - Site subdomain
     * @returns {Object} { success: boolean, error: string|null }
     */
    function deleteSite(subdomain) {
        if (!subdomain || typeof subdomain !== 'string') {
            return {
                success: false,
                error: 'النطاق الفرعي غير صالح'
            };
        }
        
        const loadResult = loadAllSites();
        if (!loadResult.success) {
            return {
                success: false,
                error: loadResult.error
            };
        }
        
        const allData = loadResult.data;
        
        if (!allData.sites[subdomain]) {
            return {
                success: false,
                error: 'الموقع غير موجود'
            };
        }
        
        delete allData.sites[subdomain];
        
        return saveAllSites(allData);
    }
    
    /**
     * Check if a site exists
     * @param {string} subdomain - Site subdomain
     * @returns {boolean} True if site exists
     */
    function siteExists(subdomain) {
        if (!subdomain || typeof subdomain !== 'string') {
            return false;
        }
        
        const loadResult = loadAllSites();
        if (!loadResult.success) {
            return false;
        }
        
        return loadResult.data.sites[subdomain] !== undefined;
    }
    
    /**
     * Get all subdomains
     * @returns {Array<string>} Array of subdomain strings
     */
    function getAllSubdomains() {
        const loadResult = loadAllSites();
        if (!loadResult.success) {
            return [];
        }
        
        return Object.keys(loadResult.data.sites);
    }
    
    /**
     * Save a message to a site
     * @param {string} subdomain - Site subdomain
     * @param {Object} message - Message object with text and optional id/timestamp
     * @returns {Object} { success: boolean, error: string|null, messageId: string|null }
     */
    function saveMessage(subdomain, message) {
        if (!subdomain || typeof subdomain !== 'string') {
            return {
                success: false,
                error: 'النطاق الفرعي غير صالح',
                messageId: null
            };
        }
        
        if (!message || typeof message !== 'object' || !message.text) {
            return {
                success: false,
                error: 'بيانات الرسالة غير صالحة',
                messageId: null
            };
        }
        
        const loadResult = loadSite(subdomain);
        if (!loadResult.success) {
            return {
                success: false,
                error: loadResult.error,
                messageId: null
            };
        }
        
        if (!loadResult.data) {
            return {
                success: false,
                error: 'الموقع غير موجود',
                messageId: null
            };
        }
        
        const siteData = loadResult.data;
        
        // Generate message ID if not provided
        const messageId = message.id || `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const timestamp = message.timestamp || new Date().toISOString();
        const messageType = message.type || 'guest-message';
        
        const messageToSave = {
            id: messageId,
            text: message.text,
            timestamp: timestamp,
            type: messageType
        };
        
        // Initialize messages array if it doesn't exist
        if (!siteData.messages) {
            siteData.messages = [];
        }
        
        siteData.messages.push(messageToSave);
        
        const saveResult = saveSite(subdomain, siteData);
        
        if (!saveResult.success) {
            return {
                success: false,
                error: saveResult.error,
                messageId: null
            };
        }
        
        return {
            success: true,
            error: null,
            messageId: messageId
        };
    }
    
    /**
     * Get all messages for a site
     * @param {string} subdomain - Site subdomain
     * @returns {Object} { success: boolean, data: Array, error: string|null }
     */
    function getMessages(subdomain) {
        if (!subdomain || typeof subdomain !== 'string') {
            return {
                success: false,
                data: [],
                error: 'النطاق الفرعي غير صالح'
            };
        }
        
        const loadResult = loadSite(subdomain);
        if (!loadResult.success) {
            return {
                success: false,
                data: [],
                error: loadResult.error
            };
        }
        
        if (!loadResult.data) {
            return {
                success: false,
                data: [],
                error: 'الموقع غير موجود'
            };
        }
        
        const messages = loadResult.data.messages || [];
        
        return {
            success: true,
            data: messages,
            error: null
        };
    }
    
    /**
     * Increment visitor count for a site
     * @param {string} subdomain - Site subdomain
     * @returns {Object} { success: boolean, count: number|null, error: string|null }
     */
    function incrementVisitorCount(subdomain) {
        if (!subdomain || typeof subdomain !== 'string') {
            return {
                success: false,
                count: null,
                error: 'النطاق الفرعي غير صالح'
            };
        }
        
        const loadResult = loadSite(subdomain);
        if (!loadResult.success) {
            return {
                success: false,
                count: null,
                error: loadResult.error
            };
        }
        
        if (!loadResult.data) {
            return {
                success: false,
                count: null,
                error: 'الموقع غير موجود'
            };
        }
        
        const siteData = loadResult.data;
        
        // Initialize visitor count if it doesn't exist
        if (siteData.visitorCount === undefined) {
            siteData.visitorCount = 0;
        }
        
        siteData.visitorCount += 1;
        
        const saveResult = saveSite(subdomain, siteData);
        
        if (!saveResult.success) {
            return {
                success: false,
                count: null,
                error: saveResult.error
            };
        }
        
        return {
            success: true,
            count: siteData.visitorCount,
            error: null
        };
    }
    
    /**
     * Get visitor count for a site
     * @param {string} subdomain - Site subdomain
     * @returns {Object} { success: boolean, count: number|null, error: string|null }
     */
    function getVisitorCount(subdomain) {
        if (!subdomain || typeof subdomain !== 'string') {
            return {
                success: false,
                count: null,
                error: 'النطاق الفرعي غير صالح'
            };
        }
        
        const loadResult = loadSite(subdomain);
        if (!loadResult.success) {
            return {
                success: false,
                count: null,
                error: loadResult.error
            };
        }
        
        if (!loadResult.data) {
            return {
                success: false,
                count: null,
                error: 'الموقع غير موجود'
            };
        }
        
        const count = loadResult.data.visitorCount || 0;
        
        return {
            success: true,
            count: count,
            error: null
        };
    }
    
    // Public API
    return {
        saveSite,
        loadSite,
        deleteSite,
        siteExists,
        getAllSubdomains,
        saveMessage,
        getMessages,
        incrementVisitorCount,
        getVisitorCount
    };
})();

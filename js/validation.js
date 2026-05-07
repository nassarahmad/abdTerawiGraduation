/**
 * Validation Module - Input validation
 * Graduation VIP Website
 */

const Validation = (function() {
    'use strict';
    
    /**
     * Validate subdomain format and constraints
     * Requirements: 1.2, 1.4
     * @param {string} subdomain - The subdomain to validate
     * @returns {Object} { valid: boolean, errors: Array }
     */
    function validateSubdomain(subdomain) {
        const errors = [];
        
        // Check if subdomain is provided
        if (!subdomain || typeof subdomain !== 'string') {
            errors.push({ field: 'subdomain', message: 'النطاق الفرعي مطلوب' });
            return { valid: false, errors };
        }
        
        // Trim whitespace
        const trimmed = subdomain.trim();
        
        // Check minimum length (3 characters)
        if (trimmed.length < 3) {
            errors.push({ field: 'subdomain', message: 'يجب أن يكون النطاق 3 أحرف على الأقل' });
        }
        
        // Check maximum length (50 characters)
        if (trimmed.length > 50) {
            errors.push({ field: 'subdomain', message: 'يجب أن لا يتجاوز النطاق 50 حرف' });
        }
        
        // Check alphanumeric only (a-z, A-Z, 0-9)
        if (!/^[a-zA-Z0-9]+$/.test(trimmed)) {
            errors.push({ field: 'subdomain', message: 'يجب أن يحتوي النطاق على أحرف وأرقام إنجليزية فقط' });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    /**
     * Validate message text and length
     * Requirements: 5.3, 9.5, 12.1, 12.2, 12.3, 12.5
     * @param {string} text - The message text to validate
     * @param {number} maxLength - Maximum allowed length (500 for VIP, 300 for Memory Book)
     * @returns {Object} { valid: boolean, errors: Array }
     */
    function validateMessage(text, maxLength = 500) {
        const errors = [];
        
        // Check if text is provided
        if (text === null || text === undefined) {
            errors.push({ field: 'message', message: 'الرسالة مطلوبة' });
            return { valid: false, errors };
        }
        
        // Convert to string if not already
        const messageText = String(text);
        
        // Check for empty or whitespace-only messages
        const trimmed = messageText.trim();
        if (trimmed.length === 0) {
            errors.push({ field: 'message', message: 'الرسالة لا يمكن أن تكون فارغة' });
            return { valid: false, errors };
        }
        
        // Check minimum length (1 character after trimming)
        if (trimmed.length < 1) {
            errors.push({ field: 'message', message: 'الرسالة يجب أن تحتوي على حرف واحد على الأقل' });
        }
        
        // Check maximum length
        if (trimmed.length > maxLength) {
            errors.push({ 
                field: 'message', 
                message: `الرسالة يجب أن لا تتجاوز ${maxLength} حرف` 
            });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    /**
     * Validate image file format and size
     * Requirements: 3.3, 7.4
     * @param {File} file - The image file to validate
     * @param {number} maxSize - Maximum file size in bytes (default 5MB)
     * @returns {Object} { valid: boolean, errors: Array }
     */
    function validateImage(file, maxSize = 5 * 1024 * 1024) {
        const errors = [];
        
        // Check if file is provided
        if (!file) {
            errors.push({ field: 'image', message: 'الصورة مطلوبة' });
            return { valid: false, errors };
        }
        
        // Check if it's a File object
        if (!(file instanceof File)) {
            errors.push({ field: 'image', message: 'نوع الملف غير صحيح' });
            return { valid: false, errors };
        }
        
        // Validate file type (JPEG, PNG, WebP)
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type.toLowerCase())) {
            errors.push({ 
                field: 'image', 
                message: 'نوع الصورة غير مدعوم. يرجى استخدام JPEG أو PNG أو WebP' 
            });
        }
        
        // Validate file size
        if (file.size > maxSize) {
            const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(0);
            errors.push({ 
                field: 'image', 
                message: `حجم الصورة كبير جداً. الحد الأقصى ${maxSizeMB} ميجابايت` 
            });
        }
        
        // Check for zero-size files
        if (file.size === 0) {
            errors.push({ field: 'image', message: 'الصورة فارغة أو تالفة' });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    /**
     * Validate audio file format and size
     * Requirements: 6.3
     * @param {File} file - The audio file to validate
     * @param {number} maxSize - Maximum file size in bytes (default 10MB)
     * @returns {Object} { valid: boolean, errors: Array }
     */
    function validateAudio(file, maxSize = 10 * 1024 * 1024) {
        const errors = [];
        
        // Check if file is provided
        if (!file) {
            errors.push({ field: 'audio', message: 'الملف الصوتي مطلوب' });
            return { valid: false, errors };
        }
        
        // Check if it's a File object
        if (!(file instanceof File)) {
            errors.push({ field: 'audio', message: 'نوع الملف غير صحيح' });
            return { valid: false, errors };
        }
        
        // Validate file type (MP3, WAV)
        const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/wave', 'audio/x-wav'];
        if (!validTypes.includes(file.type.toLowerCase())) {
            errors.push({ 
                field: 'audio', 
                message: 'نوع الملف الصوتي غير مدعوم. يرجى استخدام MP3 أو WAV' 
            });
        }
        
        // Validate file size
        if (file.size > maxSize) {
            const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(0);
            errors.push({ 
                field: 'audio', 
                message: `حجم الملف الصوتي كبير جداً. الحد الأقصى ${maxSizeMB} ميجابايت` 
            });
        }
        
        // Check for zero-size files
        if (file.size === 0) {
            errors.push({ field: 'audio', message: 'الملف الصوتي فارغ أو تالف' });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    /**
     * Validate date string format (ISO 8601)
     * Requirements: 4.5
     * @param {string} dateString - The date string to validate
     * @returns {Object} { valid: boolean, errors: Array }
     */
    function validateDate(dateString) {
        const errors = [];
        
        // Check if date string is provided
        if (!dateString || typeof dateString !== 'string') {
            errors.push({ field: 'date', message: 'التاريخ مطلوب' });
            return { valid: false, errors };
        }
        
        // Try to parse the date
        const date = new Date(dateString);
        
        // Check if date is valid
        if (isNaN(date.getTime())) {
            errors.push({ field: 'date', message: 'صيغة التاريخ غير صحيحة. يرجى استخدام صيغة ISO 8601' });
            return { valid: false, errors };
        }
        
        // Additional check: ensure the date string follows ISO 8601 format
        // ISO 8601 format: YYYY-MM-DDTHH:mm:ss.sssZ or YYYY-MM-DD
        const iso8601Regex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:\d{2})?)?$/;
        if (!iso8601Regex.test(dateString.trim())) {
            errors.push({ field: 'date', message: 'صيغة التاريخ يجب أن تكون ISO 8601' });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    /**
     * Validate rating value (1-10)
     * Requirements: 10.3
     * @param {number} rating - The rating value to validate
     * @returns {Object} { valid: boolean, errors: Array }
     */
    function validateRating(rating) {
        const errors = [];
        
        // Check if rating is provided
        if (rating === null || rating === undefined) {
            errors.push({ field: 'rating', message: 'التقييم مطلوب' });
            return { valid: false, errors };
        }
        
        // Convert to number if string
        const ratingNum = Number(rating);
        
        // Check if it's a valid number
        if (isNaN(ratingNum)) {
            errors.push({ field: 'rating', message: 'التقييم يجب أن يكون رقماً' });
            return { valid: false, errors };
        }
        
        // Check if it's an integer
        if (!Number.isInteger(ratingNum)) {
            errors.push({ field: 'rating', message: 'التقييم يجب أن يكون رقماً صحيحاً' });
        }
        
        // Check minimum value (1)
        if (ratingNum < 1) {
            errors.push({ field: 'rating', message: 'التقييم يجب أن يكون 1 على الأقل' });
        }
        
        // Check maximum value (10)
        if (ratingNum > 10) {
            errors.push({ field: 'rating', message: 'التقييم يجب أن لا يتجاوز 10' });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    // Public API
    return {
        validateSubdomain,
        validateMessage,
        validateImage,
        validateAudio,
        validateDate,
        validateRating
    };
})();

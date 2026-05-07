/**
 * Countdown Component - مكون العد التنازلي
 * Graduation VIP Website
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */

const Countdown = (function() {
    'use strict';
    
    let intervalId = null;
    let targetDate = null;
    let elementId = null;
    
    /**
     * تهيئة العد التنازلي
     * @param {string} targetDateString - تاريخ التخرج (ISO 8601)
     * @param {string} containerId - معرف العنصر الذي سيحتوي على العد التنازلي
     * @returns {Object} { success: boolean, error?: string }
     */
    function init(targetDateString, containerId) {
        // إيقاف أي عد تنازلي سابق
        stop();
        
        // التحقق من صحة المعاملات
        if (!targetDateString || !containerId) {
            return {
                success: false,
                error: 'التاريخ ومعرف العنصر مطلوبان'
            };
        }
        
        // التحقق من صحة التاريخ
        const date = new Date(targetDateString);
        if (isNaN(date.getTime())) {
            return {
                success: false,
                error: 'صيغة التاريخ غير صحيحة'
            };
        }
        
        targetDate = date;
        elementId = containerId;
        
        // تحديث العرض فوراً
        update();
        
        // بدء التحديث كل ثانية
        intervalId = setInterval(update, 1000);
        
        return { success: true };
    }
    
    /**
     * تحديث عرض العد التنازلي
     */
    function update() {
        if (!targetDate || !elementId) {
            return;
        }
        
        const container = document.getElementById(elementId);
        if (!container) {
            stop();
            return;
        }
        
        const now = new Date();
        const diff = targetDate - now;
        
        // إذا كان التاريخ في الماضي، عرض رسالة تهنئة
        if (diff <= 0) {
            container.innerHTML = `
                <div class="countdown-congratulations">
                    <h2>🎓 مبروك التخرج! 🎉</h2>
                    <p>تهانينا على هذا الإنجاز العظيم</p>
                </div>
            `;
            stop();
            return;
        }
        
        // حساب الوقت المتبقي
        const timeRemaining = calculateTimeRemaining(diff);
        
        // عرض العد التنازلي
        container.innerHTML = `
            <div class="countdown-display">
                <div class="countdown-item">
                    <span class="countdown-value">${timeRemaining.days}</span>
                    <span class="countdown-label">يوم</span>
                </div>
                <div class="countdown-separator">:</div>
                <div class="countdown-item">
                    <span class="countdown-value">${timeRemaining.hours}</span>
                    <span class="countdown-label">ساعة</span>
                </div>
                <div class="countdown-separator">:</div>
                <div class="countdown-item">
                    <span class="countdown-value">${timeRemaining.minutes}</span>
                    <span class="countdown-label">دقيقة</span>
                </div>
                <div class="countdown-separator">:</div>
                <div class="countdown-item">
                    <span class="countdown-value">${timeRemaining.seconds}</span>
                    <span class="countdown-label">ثانية</span>
                </div>
            </div>
        `;
    }
    
    /**
     * حساب الوقت المتبقي
     * @param {number} milliseconds - الوقت بالميلي ثانية
     * @returns {Object} { days, hours, minutes, seconds }
     */
    function calculateTimeRemaining(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        return {
            days: days,
            hours: hours % 24,
            minutes: minutes % 60,
            seconds: seconds % 60
        };
    }
    
    /**
     * إيقاف العد التنازلي
     */
    function stop() {
        if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
        }
    }
    
    /**
     * الحصول على حالة العد التنازلي
     * @returns {Object} { running: boolean, targetDate: Date|null }
     */
    function getStatus() {
        return {
            running: intervalId !== null,
            targetDate: targetDate
        };
    }
    
    // واجهة برمجية عامة
    return {
        init,
        update,
        stop,
        getStatus,
        calculateTimeRemaining // للاختبار
    };
})();

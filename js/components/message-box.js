/**
 * Message Box Component - مكون صندوق الرسائل
 * Graduation VIP Website
 * Requirements: 5.4, 5.5, 18.1, 18.2, 18.3, 18.4, 18.5
 */

const MessageBox = (function() {
    'use strict';
    
    /**
     * عرض الرسائل في الحاوية
     * @param {Array} messages - مصفوفة الرسائل
     * @param {string} containerId - معرف العنصر الحاوي
     * @returns {Object} { success: boolean, error?: string }
     */
    function render(messages, containerId) {
        const container = document.getElementById(containerId);
        if (!container) {
            return {
                success: false,
                error: 'العنصر الحاوي غير موجود'
            };
        }
        
        // إذا لم تكن هناك رسائل، عرض حالة فارغة
        if (!messages || messages.length === 0) {
            container.innerHTML = `
                <div class="message-box-empty">
                    <p>لا توجد رسائل بعد. كن أول من يكتب ذكرى!</p>
                </div>
            `;
            return { success: true };
        }
        
        // ترتيب الرسائل حسب التاريخ (الأحدث أولاً)
        const sortedMessages = [...messages].sort((a, b) => {
            return new Date(b.timestamp) - new Date(a.timestamp);
        });
        
        // بناء HTML للرسائل
        const messagesHTML = sortedMessages.map(message => {
            const formattedTime = formatTimestamp(message.timestamp);
            const messageText = escapeHtml(message.text);
            
            return `
                <div class="message-item" data-message-id="${message.id}">
                    <div class="message-content">
                        <p class="message-text">${messageText}</p>
                    </div>
                    <div class="message-meta">
                        <span class="message-time">${formattedTime}</span>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = `
            <div class="message-box-list">
                ${messagesHTML}
            </div>
        `;
        
        return { success: true };
    }
    
    /**
     * إضافة رسالة جديدة إلى العرض
     * @param {Object} message - الرسالة الجديدة
     * @param {string} containerId - معرف العنصر الحاوي
     * @returns {Object} { success: boolean, error?: string }
     */
    function addMessage(message, containerId) {
        const container = document.getElementById(containerId);
        if (!container) {
            return {
                success: false,
                error: 'العنصر الحاوي غير موجود'
            };
        }
        
        // البحث عن قائمة الرسائل أو إنشاؤها
        let messageList = container.querySelector('.message-box-list');
        
        // إذا كانت هناك حالة فارغة، إزالتها
        const emptyState = container.querySelector('.message-box-empty');
        if (emptyState) {
            emptyState.remove();
        }
        
        // إنشاء قائمة الرسائل إذا لم تكن موجودة
        if (!messageList) {
            messageList = document.createElement('div');
            messageList.className = 'message-box-list';
            container.appendChild(messageList);
        }
        
        // إنشاء عنصر الرسالة
        const formattedTime = formatTimestamp(message.timestamp);
        const messageText = escapeHtml(message.text);
        
        const messageElement = document.createElement('div');
        messageElement.className = 'message-item message-item-new';
        messageElement.dataset.messageId = message.id;
        messageElement.innerHTML = `
            <div class="message-content">
                <p class="message-text">${messageText}</p>
            </div>
            <div class="message-meta">
                <span class="message-time">${formattedTime}</span>
            </div>
        `;
        
        // إضافة الرسالة في البداية (الأحدث أولاً)
        messageList.insertBefore(messageElement, messageList.firstChild);
        
        // التمرير إلى الرسالة الجديدة
        setTimeout(() => {
            messageElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            messageElement.classList.remove('message-item-new');
        }, 100);
        
        return { success: true };
    }
    
    /**
     * تنسيق الطابع الزمني
     * @param {string} timestamp - الطابع الزمني (ISO 8601)
     * @returns {string} الطابع الزمني المنسق
     */
    function formatTimestamp(timestamp) {
        if (!timestamp) {
            return 'الآن';
        }
        
        const date = new Date(timestamp);
        if (isNaN(date.getTime())) {
            return 'تاريخ غير صحيح';
        }
        
        const now = new Date();
        const diffMs = now - date;
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        // إذا كان التاريخ خلال 7 أيام، استخدم التنسيق النسبي
        if (diffDays < 7) {
            return formatRelativeTime(diffMs);
        }
        
        // خلاف ذلك، استخدم التنسيق المطلق
        return formatAbsoluteDate(date);
    }
    
    /**
     * تنسيق الوقت النسبي (مثل "منذ ساعتين")
     * @param {number} diffMs - الفرق بالميلي ثانية
     * @returns {string} الوقت النسبي
     */
    function formatRelativeTime(diffMs) {
        const seconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (seconds < 60) {
            return 'الآن';
        } else if (minutes < 60) {
            return `منذ ${minutes} ${minutes === 1 ? 'دقيقة' : minutes === 2 ? 'دقيقتين' : 'دقائق'}`;
        } else if (hours < 24) {
            return `منذ ${hours} ${hours === 1 ? 'ساعة' : hours === 2 ? 'ساعتين' : 'ساعات'}`;
        } else {
            return `منذ ${days} ${days === 1 ? 'يوم' : days === 2 ? 'يومين' : 'أيام'}`;
        }
    }
    
    /**
     * تنسيق التاريخ المطلق
     * @param {Date} date - كائن التاريخ
     * @returns {string} التاريخ المنسق
     */
    function formatAbsoluteDate(date) {
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        
        return `${year}/${month}/${day}`;
    }
    
    /**
     * تحويل النص إلى HTML آمن (منع XSS)
     * @param {string} text - النص
     * @returns {string} النص الآمن
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML.replace(/\n/g, '<br>');
    }
    
    /**
     * الحصول على عدد الرسائل المعروضة
     * @param {string} containerId - معرف العنصر الحاوي
     * @returns {number} عدد الرسائل
     */
    function getMessageCount(containerId) {
        const container = document.getElementById(containerId);
        if (!container) {
            return 0;
        }
        
        const messages = container.querySelectorAll('.message-item');
        return messages.length;
    }
    
    // واجهة برمجية عامة
    return {
        render,
        addMessage,
        formatTimestamp,
        getMessageCount
    };
})();

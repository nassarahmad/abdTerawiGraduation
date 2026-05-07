/**
 * VIP Page Template - قالب صفحة VIP
 * Graduation VIP Website
 * Requirements: 3.1, 3.2, 3.5, 4.1, 5.1, 5.2, 6.1, 7.1, 8.1, 8.2
 */

const VIPPage = (function() {
    'use strict';
    
    /**
     * عرض صفحة VIP
     * @param {Object} siteData - بيانات الموقع
     * @param {HTMLElement} container - العنصر الحاوي
     * @returns {Object} { success: boolean, error?: string }
     */
    function render(siteData, container) {
        if (!siteData || !container) {
            return {
                success: false,
                error: 'البيانات أو العنصر الحاوي مفقود'
            };
        }
        
        const graduate = siteData.graduateData || {};
        const messages = siteData.messages || [];
        
        // بناء HTML للصفحة
        container.innerHTML = `
            <div class="vip-page">
                <!-- قسم الترحيب -->
                <section class="vip-hero">
                    <div class="container">
                        <div class="vip-profile">
                            <div class="vip-photo-container">
                                <img src="${graduate.photo || 'assets/images/default-avatar.png'}" 
                                     alt="${graduate.name || 'الخريج'}" 
                                     class="vip-photo">
                            </div>
                            <h1 class="vip-name">${graduate.name || 'الخريج'}</h1>
                            <p class="vip-welcome">${graduate.welcomeMessage || 'مرحباً بكم في حفل تخرجي'}</p>
                        </div>
                    </div>
                </section>
                
                <!-- قسم العد التنازلي -->
                ${graduate.graduationDate ? `
                <section class="vip-countdown-section">
                    <div class="container">
                        <h2 class="section-title">العد التنازلي للتخرج</h2>
                        <div id="vip-countdown"></div>
                    </div>
                </section>
                ` : ''}
                
                <!-- قسم اقتباس النجاح -->
                ${graduate.successQuote ? `
                <section class="vip-quote-section">
                    <div class="container">
                        <blockquote class="vip-quote">
                            <p>"${graduate.successQuote}"</p>
                        </blockquote>
                    </div>
                </section>
                ` : ''}
                
                <!-- قسم معرض الصور -->
                ${graduate.universityPhotos && graduate.universityPhotos.length > 0 ? `
                <section class="vip-gallery-section">
                    <div class="container">
                        <h2 class="section-title">صور الجامعة</h2>
                        <div id="vip-gallery"></div>
                    </div>
                </section>
                ` : ''}
                
                <!-- قسم الرسائل -->
                <section class="vip-messages-section">
                    <div class="container">
                        <h2 class="section-title">رسائل الأصدقاء والعائلة</h2>
                        
                        <!-- نموذج إضافة رسالة -->
                        <div class="vip-message-form">
                            <h3>اكتب لي ذكرى</h3>
                            <form id="vip-message-form">
                                <textarea 
                                    id="vip-message-input" 
                                    class="message-input" 
                                    placeholder="اكتب رسالتك هنا..."
                                    maxlength="500"
                                    rows="4"
                                    required
                                ></textarea>
                                <div class="form-actions">
                                    <span class="char-counter">
                                        <span id="vip-char-count">0</span> / 500
                                    </span>
                                    <button type="submit" class="btn btn-primary">إرسال الرسالة</button>
                                </div>
                                <div id="vip-message-error" class="error-message" style="display: none;"></div>
                                <div id="vip-message-success" class="success-message" style="display: none;">
                                    تم إرسال رسالتك بنجاح!
                                </div>
                            </form>
                        </div>
                        
                        <!-- عرض الرسائل -->
                        <div id="vip-messages" class="vip-messages-container"></div>
                    </div>
                </section>
                
                <!-- مشغل الصوت -->
                <div id="vip-audio-player" class="audio-player-container"></div>
            </div>
        `;
        
        // تهيئة المكونات
        initComponents(siteData);
        
        return { success: true };
    }
    
    /**
     * تهيئة جميع المكونات
     * @param {Object} siteData - بيانات الموقع
     */
    function initComponents(siteData) {
        const graduate = siteData.graduateData || {};
        
        // تهيئة العد التنازلي
        if (graduate.graduationDate) {
            if (typeof Countdown !== 'undefined') {
                Countdown.init(graduate.graduationDate, 'vip-countdown');
            }
        }
        
        // تهيئة معرض الصور
        if (graduate.universityPhotos && graduate.universityPhotos.length > 0) {
            if (typeof Gallery !== 'undefined') {
                Gallery.render(graduate.universityPhotos, 'vip-gallery');
            }
        }
        
        // تهيئة صندوق الرسائل
        if (typeof MessageBox !== 'undefined') {
            MessageBox.render(siteData.messages || [], 'vip-messages');
        }
        
        // تهيئة مشغل الصوت
        if (graduate.backgroundMusic) {
            if (typeof AudioPlayer !== 'undefined') {
                AudioPlayer.init(
                    graduate.backgroundMusic, 
                    'vip-audio-player', 
                    true, 
                    siteData.subdomain
                );
            }
        }
        
        // تهيئة نموذج الرسالة
        initMessageForm(siteData.subdomain);
    }
    
    /**
     * تهيئة نموذج إضافة رسالة
     * @param {string} subdomain - النطاق الفرعي
     */
    function initMessageForm(subdomain) {
        const form = document.getElementById('vip-message-form');
        const input = document.getElementById('vip-message-input');
        const charCount = document.getElementById('vip-char-count');
        const errorDiv = document.getElementById('vip-message-error');
        const successDiv = document.getElementById('vip-message-success');
        
        if (!form || !input) {
            return;
        }
        
        // تحديث عداد الأحرف
        input.addEventListener('input', () => {
            if (charCount) {
                charCount.textContent = input.value.length;
            }
        });
        
        // معالجة إرسال النموذج
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // إخفاء الرسائل السابقة
            if (errorDiv) errorDiv.style.display = 'none';
            if (successDiv) successDiv.style.display = 'none';
            
            const messageText = input.value.trim();
            
            // التحقق من الصحة
            if (typeof Validation !== 'undefined') {
                const validation = Validation.validateMessage(messageText, 500);
                if (!validation.valid) {
                    if (errorDiv) {
                        errorDiv.textContent = validation.errors[0].message;
                        errorDiv.style.display = 'block';
                    }
                    return;
                }
            }
            
            // حفظ الرسالة
            if (typeof Storage !== 'undefined') {
                const result = Storage.saveMessage(subdomain, {
                    text: messageText,
                    type: 'guest-message'
                });
                
                if (result.success) {
                    // إظهار رسالة النجاح
                    if (successDiv) {
                        successDiv.style.display = 'block';
                    }
                    
                    // مسح النموذج
                    input.value = '';
                    if (charCount) charCount.textContent = '0';
                    
                    // تحديث عرض الرسائل
                    const messagesResult = Storage.getMessages(subdomain);
                    if (messagesResult.success && typeof MessageBox !== 'undefined') {
                        MessageBox.render(messagesResult.data, 'vip-messages');
                    }
                    
                    // إخفاء رسالة النجاح بعد 3 ثواني
                    setTimeout(() => {
                        if (successDiv) successDiv.style.display = 'none';
                    }, 3000);
                } else {
                    if (errorDiv) {
                        errorDiv.textContent = result.error || 'حدث خطأ في حفظ الرسالة';
                        errorDiv.style.display = 'block';
                    }
                }
            }
        });
    }
    
    // واجهة برمجية عامة
    return {
        render
    };
})();

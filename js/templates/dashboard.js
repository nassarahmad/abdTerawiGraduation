/**
 * Dashboard Template - لوحة تحكم الخريج
 * Graduation VIP Website
 * Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 17.1, 17.2, 17.3, 17.4, 17.5
 */

const Dashboard = (function() {
    'use strict';
    
    let currentSubdomain = null;
    let currentSiteData = null;
    
    /**
     * عرض لوحة التحكم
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
        
        currentSubdomain = siteData.subdomain;
        currentSiteData = siteData;
        
        const stats = calculateStats(siteData);
        const siteUrl = `${window.location.origin}${window.location.pathname}#/${siteData.subdomain}`;
        
        // بناء HTML للوحة التحكم
        container.innerHTML = `
            <div class="dashboard">
                <div class="container">
                    <!-- رأس لوحة التحكم -->
                    <div class="dashboard-header">
                        <h1 class="dashboard-title">لوحة التحكم</h1>
                        <p class="dashboard-subtitle">مرحباً ${siteData.graduateData?.name || 'بك'}</p>
                        <div class="dashboard-actions">
                            <button class="btn btn-secondary" onclick="Router.navigate('/${siteData.subdomain}')">
                                عرض الصفحة العامة
                            </button>
                        </div>
                    </div>
                    
                    <!-- الإحصائيات -->
                    <div class="dashboard-stats">
                        <div class="stat-card">
                            <div class="stat-icon">📊</div>
                            <div class="stat-content">
                                <div class="stat-value">${stats.totalMessages}</div>
                                <div class="stat-label">إجمالي الرسائل</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">👥</div>
                            <div class="stat-content">
                                <div class="stat-value">${stats.visitorCount}</div>
                                <div class="stat-label">عدد الزوار</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">💬</div>
                            <div class="stat-content">
                                <div class="stat-value">${stats.challengeResponses}</div>
                                <div class="stat-label">ردود التحدي</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">📖</div>
                            <div class="stat-content">
                                <div class="stat-value">${stats.memoryBookEntries}</div>
                                <div class="stat-label">ذكريات الكتاب</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- المشاركة -->
                    <div class="dashboard-section">
                        <h2 class="section-title">مشاركة الموقع</h2>
                        <div class="share-container">
                            <div class="share-url">
                                <input 
                                    type="text" 
                                    id="share-url-input" 
                                    class="share-url-input" 
                                    value="${siteUrl}" 
                                    readonly
                                >
                                <button class="btn btn-primary" id="copy-url-btn">
                                    نسخ الرابط
                                </button>
                            </div>
                            <div class="share-qr">
                                <button class="btn btn-secondary" id="generate-qr-btn">
                                    توليد رمز QR
                                </button>
                                <div id="qr-code-container" class="qr-code-container" style="display: none;">
                                    <canvas id="qr-code-canvas"></canvas>
                                    <button class="btn btn-small" id="download-qr-btn">
                                        تحميل رمز QR
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- الرسائل -->
                    <div class="dashboard-section">
                        <h2 class="section-title">الرسائل (${stats.guestMessages})</h2>
                        <div id="dashboard-messages" class="dashboard-messages"></div>
                    </div>
                    
                    <!-- ردود التحدي -->
                    ${stats.challengeResponses > 0 ? `
                    <div class="dashboard-section">
                        <h2 class="section-title">ردود التحدي (${stats.challengeResponses})</h2>
                        <div id="dashboard-challenges" class="dashboard-challenges"></div>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;
        
        // تهيئة المكونات
        initShareFunctionality(siteUrl);
        displayMessages(siteData.messages || []);
        if (stats.challengeResponses > 0) {
            displayChallengeResponses(siteData.challengeResponses || []);
        }
        
        return { success: true };
    }
    
    /**
     * حساب الإحصائيات
     * @param {Object} siteData - بيانات الموقع
     * @returns {Object} الإحصائيات
     */
    function calculateStats(siteData) {
        const messages = siteData.messages || [];
        const challengeResponses = siteData.challengeResponses || [];
        
        // تصنيف الرسائل
        const guestMessages = messages.filter(m => m.type === 'guest-message').length;
        const memoryBookEntries = messages.filter(m => m.type === 'memory-book-entry').length;
        
        return {
            totalMessages: messages.length,
            guestMessages: guestMessages,
            memoryBookEntries: memoryBookEntries,
            challengeResponses: challengeResponses.length,
            visitorCount: siteData.visitorCount || 0
        };
    }
    
    /**
     * تهيئة وظائف المشاركة
     * @param {string} siteUrl - رابط الموقع
     */
    function initShareFunctionality(siteUrl) {
        // نسخ الرابط
        const copyBtn = document.getElementById('copy-url-btn');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                const input = document.getElementById('share-url-input');
                if (input) {
                    input.select();
                    document.execCommand('copy');
                    
                    // تغيير نص الزر مؤقتاً
                    const originalText = copyBtn.textContent;
                    copyBtn.textContent = 'تم النسخ!';
                    copyBtn.classList.add('btn-success');
                    
                    setTimeout(() => {
                        copyBtn.textContent = originalText;
                        copyBtn.classList.remove('btn-success');
                    }, 2000);
                }
            });
        }
        
        // توليد رمز QR
        const generateQrBtn = document.getElementById('generate-qr-btn');
        if (generateQrBtn) {
            generateQrBtn.addEventListener('click', () => {
                generateQRCode(siteUrl);
            });
        }
    }
    
    /**
     * توليد رمز QR
     * @param {string} url - الرابط
     */
    function generateQRCode(url) {
        if (typeof MediaHandler === 'undefined') {
            alert('وحدة معالجة الوسائط غير متوفرة');
            return;
        }
        
        const result = MediaHandler.generateQRCode(url);
        
        if (result.success) {
            const container = document.getElementById('qr-code-container');
            const canvas = document.getElementById('qr-code-canvas');
            
            if (container && canvas) {
                // عرض الصورة على Canvas
                const img = new Image();
                img.onload = () => {
                    const ctx = canvas.getContext('2d');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    
                    container.style.display = 'block';
                };
                img.src = result.data;
                
                // تهيئة زر التحميل
                const downloadBtn = document.getElementById('download-qr-btn');
                if (downloadBtn) {
                    downloadBtn.onclick = () => {
                        const link = document.createElement('a');
                        link.download = `qr-code-${currentSubdomain}.png`;
                        link.href = result.data;
                        link.click();
                    };
                }
            }
        } else {
            alert(result.message || 'فشل توليد رمز QR');
        }
    }
    
    /**
     * عرض الرسائل
     * @param {Array} messages - مصفوفة الرسائل
     */
    function displayMessages(messages) {
        const container = document.getElementById('dashboard-messages');
        if (!container) {
            return;
        }
        
        if (messages.length === 0) {
            container.innerHTML = '<p class="empty-state">لا توجد رسائل بعد</p>';
            return;
        }
        
        // ترتيب الرسائل حسب التاريخ (الأحدث أولاً)
        const sortedMessages = [...messages].sort((a, b) => {
            return new Date(b.timestamp) - new Date(a.timestamp);
        });
        
        const messagesHTML = sortedMessages.map(message => {
            const formattedTime = typeof MessageBox !== 'undefined'
                ? MessageBox.formatTimestamp(message.timestamp)
                : new Date(message.timestamp).toLocaleDateString('ar');
            
            const typeLabel = message.type === 'memory-book-entry' ? '📖 كتاب الذكريات' : '💬 رسالة';
            
            return `
                <div class="dashboard-message-card">
                    <div class="message-header">
                        <span class="message-type">${typeLabel}</span>
                        <span class="message-date">${formattedTime}</span>
                    </div>
                    <div class="message-text">${escapeHtml(message.text)}</div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = messagesHTML;
    }
    
    /**
     * عرض ردود التحدي
     * @param {Array} responses - مصفوفة الردود
     */
    function displayChallengeResponses(responses) {
        const container = document.getElementById('dashboard-challenges');
        if (!container) {
            return;
        }
        
        if (responses.length === 0) {
            container.innerHTML = '<p class="empty-state">لا توجد ردود بعد</p>';
            return;
        }
        
        // ترتيب الردود حسب التاريخ (الأحدث أولاً)
        const sortedResponses = [...responses].sort((a, b) => {
            return new Date(b.timestamp) - new Date(a.timestamp);
        });
        
        const responsesHTML = sortedResponses.map((response, index) => {
            const formattedTime = typeof MessageBox !== 'undefined'
                ? MessageBox.formatTimestamp(response.timestamp)
                : new Date(response.timestamp).toLocaleDateString('ar');
            
            return `
                <div class="dashboard-challenge-card">
                    <div class="challenge-header">
                        <span class="challenge-number">#${sortedResponses.length - index}</span>
                        <span class="challenge-date">${formattedTime}</span>
                        <span class="challenge-rating">⭐ ${response.rating}/10</span>
                    </div>
                    <div class="challenge-content">
                        <div class="challenge-item">
                            <strong>الانطباع الأول:</strong>
                            <p>${escapeHtml(response.firstImpression)}</p>
                        </div>
                        <div class="challenge-item">
                            <strong>الموقف المميز:</strong>
                            <p>${escapeHtml(response.memorableMoment)}</p>
                        </div>
                        <div class="challenge-item">
                            <strong>الكلمات الأخيرة:</strong>
                            <p>${escapeHtml(response.finalWords)}</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = responsesHTML;
    }
    
    /**
     * تحويل النص إلى HTML آمن
     * @param {string} text - النص
     * @returns {string} النص الآمن
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML.replace(/\n/g, '<br>');
    }
    
    // واجهة برمجية عامة
    return {
        render
    };
})();

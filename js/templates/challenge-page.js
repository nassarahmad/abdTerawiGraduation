/**
 * Challenge Page Template - قالب صفحة التحدي
 * Graduation VIP Website
 * Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6
 */

const ChallengePage = (function() {
    'use strict';
    
    let currentSubdomain = null;
    
    /**
     * عرض صفحة التحدي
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
        const responses = siteData.challengeResponses || [];
        const graduateName = siteData.graduateData?.name || 'الخريج';
        
        // بناء HTML للصفحة
        container.innerHTML = `
            <div class="challenge-page">
                <div class="container">
                    <h1 class="challenge-title">تحدي الأصدقاء</h1>
                    <p class="challenge-subtitle">شاركنا رأيك عن ${graduateName}</p>
                    
                    <!-- نموذج التحدي -->
                    <div class="challenge-form-section">
                        <form id="challenge-form" class="challenge-form">
                            <!-- السؤال الأول: الانطباع الأول -->
                            <div class="form-group">
                                <label for="first-impression" class="form-label">
                                    <span class="question-number">1</span>
                                    ما هو انطباعك الأول عن ${graduateName}؟
                                </label>
                                <textarea 
                                    id="first-impression" 
                                    class="form-input" 
                                    placeholder="اكتب انطباعك الأول..."
                                    rows="3"
                                    required
                                ></textarea>
                            </div>
                            
                            <!-- السؤال الثاني: الموقف المميز -->
                            <div class="form-group">
                                <label for="memorable-moment" class="form-label">
                                    <span class="question-number">2</span>
                                    ما هو أكثر موقف مميز جمعكم؟
                                </label>
                                <textarea 
                                    id="memorable-moment" 
                                    class="form-input" 
                                    placeholder="اكتب عن موقف لا يُنسى..."
                                    rows="3"
                                    required
                                ></textarea>
                            </div>
                            
                            <!-- السؤال الثالث: الكلمات الأخيرة -->
                            <div class="form-group">
                                <label for="final-words" class="form-label">
                                    <span class="question-number">3</span>
                                    ما هي كلماتك الأخيرة للخريج؟
                                </label>
                                <textarea 
                                    id="final-words" 
                                    class="form-input" 
                                    placeholder="اكتب كلماتك الأخيرة..."
                                    rows="3"
                                    required
                                ></textarea>
                            </div>
                            
                            <!-- السؤال الرابع: التقييم -->
                            <div class="form-group">
                                <label for="rating" class="form-label">
                                    <span class="question-number">4</span>
                                    قيّم ${graduateName} من 1 إلى 10
                                </label>
                                <div class="rating-container">
                                    <input 
                                        type="range" 
                                        id="rating" 
                                        class="rating-slider" 
                                        min="1" 
                                        max="10" 
                                        value="10"
                                        required
                                    >
                                    <div class="rating-display">
                                        <span id="rating-value" class="rating-value">10</span>
                                        <span class="rating-max">/ 10</span>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- زر الإرسال -->
                            <div class="form-actions">
                                <button type="submit" class="btn btn-primary btn-large">
                                    إرسال الإجابات
                                </button>
                            </div>
                            
                            <!-- رسائل الخطأ والنجاح -->
                            <div id="challenge-error" class="error-message" style="display: none;"></div>
                            <div id="challenge-success" class="success-message" style="display: none;">
                                شكراً لمشاركتك! تم حفظ إجاباتك بنجاح.
                            </div>
                        </form>
                    </div>
                    
                    <!-- عرض الردود -->
                    <div class="challenge-responses-section">
                        <h2 class="section-title">ردود الأصدقاء (${responses.length})</h2>
                        <div id="challenge-responses" class="challenge-responses-container"></div>
                    </div>
                </div>
            </div>
        `;
        
        // تهيئة المكونات
        initForm();
        displayResponses(responses);
        
        return { success: true };
    }
    
    /**
     * تهيئة نموذج التحدي
     */
    function initForm() {
        const form = document.getElementById('challenge-form');
        const ratingSlider = document.getElementById('rating');
        const ratingValue = document.getElementById('rating-value');
        const errorDiv = document.getElementById('challenge-error');
        const successDiv = document.getElementById('challenge-success');
        
        if (!form) {
            return;
        }
        
        // تحديث عرض التقييم
        if (ratingSlider && ratingValue) {
            ratingSlider.addEventListener('input', () => {
                ratingValue.textContent = ratingSlider.value;
            });
        }
        
        // معالجة إرسال النموذج
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // إخفاء الرسائل السابقة
            if (errorDiv) errorDiv.style.display = 'none';
            if (successDiv) successDiv.style.display = 'none';
            
            // جمع البيانات
            const firstImpression = document.getElementById('first-impression')?.value.trim();
            const memorableMoment = document.getElementById('memorable-moment')?.value.trim();
            const finalWords = document.getElementById('final-words')?.value.trim();
            const rating = parseInt(document.getElementById('rating')?.value || '10');
            
            // التحقق من اكتمال جميع الحقول
            if (!firstImpression || !memorableMoment || !finalWords) {
                if (errorDiv) {
                    errorDiv.textContent = 'يرجى الإجابة على جميع الأسئلة';
                    errorDiv.style.display = 'block';
                }
                return;
            }
            
            // التحقق من التقييم
            if (typeof Validation !== 'undefined') {
                const ratingValidation = Validation.validateRating(rating);
                if (!ratingValidation.valid) {
                    if (errorDiv) {
                        errorDiv.textContent = ratingValidation.errors[0].message;
                        errorDiv.style.display = 'block';
                    }
                    return;
                }
            }
            
            // حفظ الرد
            if (typeof Storage !== 'undefined' && currentSubdomain) {
                const response = {
                    id: `resp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    firstImpression,
                    memorableMoment,
                    finalWords,
                    rating,
                    timestamp: new Date().toISOString()
                };
                
                // تحميل بيانات الموقع
                const siteResult = Storage.loadSite(currentSubdomain);
                if (!siteResult.success || !siteResult.data) {
                    if (errorDiv) {
                        errorDiv.textContent = 'حدث خطأ في تحميل بيانات الموقع';
                        errorDiv.style.display = 'block';
                    }
                    return;
                }
                
                const siteData = siteResult.data;
                
                // إضافة الرد
                if (!siteData.challengeResponses) {
                    siteData.challengeResponses = [];
                }
                siteData.challengeResponses.push(response);
                
                // حفظ البيانات
                const saveResult = Storage.saveSite(currentSubdomain, siteData);
                
                if (saveResult.success) {
                    // إظهار رسالة النجاح
                    if (successDiv) {
                        successDiv.style.display = 'block';
                    }
                    
                    // مسح النموذج
                    form.reset();
                    if (ratingValue) ratingValue.textContent = '10';
                    
                    // تحديث عرض الردود
                    displayResponses(siteData.challengeResponses);
                    
                    // التمرير إلى الردود
                    setTimeout(() => {
                        const responsesSection = document.querySelector('.challenge-responses-section');
                        if (responsesSection) {
                            responsesSection.scrollIntoView({ behavior: 'smooth' });
                        }
                    }, 500);
                    
                    // إخفاء رسالة النجاح بعد 5 ثواني
                    setTimeout(() => {
                        if (successDiv) successDiv.style.display = 'none';
                    }, 5000);
                } else {
                    if (errorDiv) {
                        errorDiv.textContent = saveResult.error || 'حدث خطأ في حفظ الإجابات';
                        errorDiv.style.display = 'block';
                    }
                }
            }
        });
    }
    
    /**
     * عرض الردود
     * @param {Array} responses - مصفوفة الردود
     */
    function displayResponses(responses) {
        const container = document.getElementById('challenge-responses');
        if (!container) {
            return;
        }
        
        // إذا لم تكن هناك ردود
        if (!responses || responses.length === 0) {
            container.innerHTML = `
                <div class="responses-empty">
                    <p>لا توجد ردود بعد. كن أول من يشارك!</p>
                </div>
            `;
            return;
        }
        
        // ترتيب الردود حسب التاريخ (الأحدث أولاً)
        const sortedResponses = [...responses].sort((a, b) => {
            return new Date(b.timestamp) - new Date(a.timestamp);
        });
        
        // بناء HTML للردود
        const responsesHTML = sortedResponses.map((response, index) => {
            const formattedTime = typeof MessageBox !== 'undefined'
                ? MessageBox.formatTimestamp(response.timestamp)
                : new Date(response.timestamp).toLocaleDateString('ar');
            
            return `
                <div class="response-card">
                    <div class="response-header">
                        <span class="response-number">#${sortedResponses.length - index}</span>
                        <span class="response-date">${formattedTime}</span>
                    </div>
                    <div class="response-content">
                        <div class="response-item">
                            <strong>الانطباع الأول:</strong>
                            <p>${escapeHtml(response.firstImpression)}</p>
                        </div>
                        <div class="response-item">
                            <strong>الموقف المميز:</strong>
                            <p>${escapeHtml(response.memorableMoment)}</p>
                        </div>
                        <div class="response-item">
                            <strong>الكلمات الأخيرة:</strong>
                            <p>${escapeHtml(response.finalWords)}</p>
                        </div>
                        <div class="response-rating">
                            <strong>التقييم:</strong>
                            <span class="rating-stars">${generateStars(response.rating)}</span>
                            <span class="rating-number">${response.rating}/10</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = responsesHTML;
    }
    
    /**
     * توليد نجوم التقييم
     * @param {number} rating - التقييم (1-10)
     * @returns {string} HTML للنجوم
     */
    function generateStars(rating) {
        const fullStars = Math.floor(rating / 2);
        const halfStar = rating % 2 === 1;
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
        
        let stars = '';
        
        // نجوم ممتلئة
        for (let i = 0; i < fullStars; i++) {
            stars += '⭐';
        }
        
        // نجمة نصف ممتلئة
        if (halfStar) {
            stars += '✨';
        }
        
        // نجوم فارغة
        for (let i = 0; i < emptyStars; i++) {
            stars += '☆';
        }
        
        return stars;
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
        render,
        displayResponses
    };
})();

/**
 * Memory Book Template - قالب كتاب الذكريات
 * Graduation VIP Website
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6
 */

const MemoryBook = (function() {
    'use strict';
    
    let currentPage = 0;
    let totalPages = 0;
    let bookMessages = [];
    let currentSubdomain = null;
    
    /**
     * عرض كتاب الذكريات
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
        bookMessages = siteData.messages || [];
        totalPages = bookMessages.length;
        
        // بناء HTML للصفحة
        container.innerHTML = `
            <div class="memory-book">
                <div class="container">
                    <h1 class="memory-book-title">كتاب الذكريات</h1>
                    <p class="memory-book-subtitle">${siteData.graduateData?.name || 'الخريج'}</p>
                    
                    <!-- الكتاب -->
                    <div class="book-container">
                        <div id="memory-book-pages" class="book-pages"></div>
                    </div>
                    
                    <!-- أزرار التنقل -->
                    <div class="book-navigation">
                        <button id="book-prev-btn" class="btn btn-secondary book-nav-btn" disabled>
                            ← السابق
                        </button>
                        <span class="book-page-counter">
                            <span id="book-current-page">0</span> / <span id="book-total-pages">0</span>
                        </span>
                        <button id="book-next-btn" class="btn btn-secondary book-nav-btn" disabled>
                            التالي →
                        </button>
                    </div>
                    
                    <!-- نموذج إضافة ذكرى -->
                    <div class="memory-form-section">
                        <h2>أضف ذكرى جديدة</h2>
                        <form id="memory-form">
                            <textarea 
                                id="memory-input" 
                                class="message-input" 
                                placeholder="اكتب ذكرى جميلة..."
                                maxlength="300"
                                rows="4"
                                required
                            ></textarea>
                            <div class="form-actions">
                                <span class="char-counter">
                                    <span id="memory-char-count">0</span> / 300
                                </span>
                                <button type="submit" class="btn btn-primary">إضافة للكتاب</button>
                            </div>
                            <div id="memory-error" class="error-message" style="display: none;"></div>
                            <div id="memory-success" class="success-message" style="display: none;">
                                تمت إضافة ذكرتك إلى الكتاب!
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        // تهيئة المكونات
        initBook();
        initForm();
        
        return { success: true };
    }
    
    /**
     * تهيئة الكتاب
     */
    function initBook() {
        // عرض الصفحة الحالية
        displayCurrentPage();
        
        // إضافة مستمعي الأحداث للأزرار
        const prevBtn = document.getElementById('book-prev-btn');
        const nextBtn = document.getElementById('book-next-btn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => turnPage('prev'));
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => turnPage('next'));
        }
        
        // التنقل بلوحة المفاتيح
        document.addEventListener('keydown', handleKeyboardNavigation);
    }
    
    /**
     * عرض الصفحة الحالية
     */
    function displayCurrentPage() {
        const pagesContainer = document.getElementById('memory-book-pages');
        const currentPageSpan = document.getElementById('book-current-page');
        const totalPagesSpan = document.getElementById('book-total-pages');
        const prevBtn = document.getElementById('book-prev-btn');
        const nextBtn = document.getElementById('book-next-btn');
        
        if (!pagesContainer) {
            return;
        }
        
        // إذا لم تكن هناك رسائل، عرض صفحة الدعوة
        if (bookMessages.length === 0) {
            pagesContainer.innerHTML = `
                <div class="book-page book-page-invitation">
                    <div class="book-page-content">
                        <h2>كتاب الذكريات فارغ</h2>
                        <p>كن أول من يكتب ذكرى جميلة في هذا الكتاب!</p>
                        <div class="invitation-icon">📖</div>
                    </div>
                </div>
            `;
            
            if (currentPageSpan) currentPageSpan.textContent = '0';
            if (totalPagesSpan) totalPagesSpan.textContent = '0';
            if (prevBtn) prevBtn.disabled = true;
            if (nextBtn) nextBtn.disabled = true;
            
            return;
        }
        
        // عرض الصفحة الحالية
        const message = bookMessages[currentPage];
        const formattedTime = typeof MessageBox !== 'undefined' 
            ? MessageBox.formatTimestamp(message.timestamp)
            : new Date(message.timestamp).toLocaleDateString('ar');
        
        pagesContainer.innerHTML = `
            <div class="book-page book-page-active">
                <div class="book-page-content">
                    <div class="book-page-text">${escapeHtml(message.text)}</div>
                    <div class="book-page-meta">
                        <span class="book-page-date">${formattedTime}</span>
                    </div>
                </div>
                <div class="book-page-decoration"></div>
            </div>
        `;
        
        // تحديث العداد
        if (currentPageSpan) currentPageSpan.textContent = currentPage + 1;
        if (totalPagesSpan) totalPagesSpan.textContent = totalPages;
        
        // تحديث حالة الأزرار
        if (prevBtn) prevBtn.disabled = currentPage === 0;
        if (nextBtn) nextBtn.disabled = currentPage === totalPages - 1;
    }
    
    /**
     * قلب الصفحة
     * @param {string} direction - الاتجاه ('prev' أو 'next')
     */
    function turnPage(direction) {
        if (direction === 'prev' && currentPage > 0) {
            currentPage--;
        } else if (direction === 'next' && currentPage < totalPages - 1) {
            currentPage++;
        } else {
            return;
        }
        
        // إضافة تأثير قلب الصفحة
        const pagesContainer = document.getElementById('memory-book-pages');
        if (pagesContainer) {
            pagesContainer.classList.add('page-turning');
            
            setTimeout(() => {
                displayCurrentPage();
                pagesContainer.classList.remove('page-turning');
            }, 300);
        } else {
            displayCurrentPage();
        }
    }
    
    /**
     * الانتقال إلى صفحة محددة
     * @param {number} pageNumber - رقم الصفحة (0-indexed)
     */
    function goToPage(pageNumber) {
        if (pageNumber >= 0 && pageNumber < totalPages) {
            currentPage = pageNumber;
            displayCurrentPage();
        }
    }
    
    /**
     * معالجة التنقل بلوحة المفاتيح
     * @param {KeyboardEvent} event - حدث لوحة المفاتيح
     */
    function handleKeyboardNavigation(event) {
        if (event.target.tagName === 'TEXTAREA' || event.target.tagName === 'INPUT') {
            return; // لا تتداخل مع إدخال النص
        }
        
        switch (event.key) {
            case 'ArrowLeft':
                turnPage('next');
                break;
            case 'ArrowRight':
                turnPage('prev');
                break;
        }
    }
    
    /**
     * تهيئة نموذج إضافة ذكرى
     */
    function initForm() {
        const form = document.getElementById('memory-form');
        const input = document.getElementById('memory-input');
        const charCount = document.getElementById('memory-char-count');
        const errorDiv = document.getElementById('memory-error');
        const successDiv = document.getElementById('memory-success');
        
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
            
            // التحقق من الصحة (حد أقصى 300 حرف لكتاب الذكريات)
            if (typeof Validation !== 'undefined') {
                const validation = Validation.validateMessage(messageText, 300);
                if (!validation.valid) {
                    if (errorDiv) {
                        errorDiv.textContent = validation.errors[0].message;
                        errorDiv.style.display = 'block';
                    }
                    return;
                }
            }
            
            // حفظ الذكرى
            if (typeof Storage !== 'undefined' && currentSubdomain) {
                const result = Storage.saveMessage(currentSubdomain, {
                    text: messageText,
                    type: 'memory-book-entry'
                });
                
                if (result.success) {
                    // إظهار رسالة النجاح
                    if (successDiv) {
                        successDiv.style.display = 'block';
                    }
                    
                    // مسح النموذج
                    input.value = '';
                    if (charCount) charCount.textContent = '0';
                    
                    // تحديث الكتاب
                    const messagesResult = Storage.getMessages(currentSubdomain);
                    if (messagesResult.success) {
                        bookMessages = messagesResult.data;
                        totalPages = bookMessages.length;
                        currentPage = totalPages - 1; // الانتقال إلى الصفحة الجديدة
                        displayCurrentPage();
                    }
                    
                    // إخفاء رسالة النجاح بعد 3 ثواني
                    setTimeout(() => {
                        if (successDiv) successDiv.style.display = 'none';
                    }, 3000);
                } else {
                    if (errorDiv) {
                        errorDiv.textContent = result.error || 'حدث خطأ في حفظ الذكرى';
                        errorDiv.style.display = 'block';
                    }
                }
            }
        });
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
    
    /**
     * تنظيف الموارد
     */
    function destroy() {
        document.removeEventListener('keydown', handleKeyboardNavigation);
    }
    
    // واجهة برمجية عامة
    return {
        render,
        turnPage,
        goToPage,
        destroy
    };
})();

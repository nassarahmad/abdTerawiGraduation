/**
 * Gallery Component - مكون معرض الصور
 * Graduation VIP Website
 * Requirements: 7.1, 7.3, 7.5
 */

const Gallery = (function() {
    'use strict';
    
    let currentLightboxIndex = 0;
    let currentPhotos = [];
    
    /**
     * عرض معرض الصور
     * @param {Array} photos - مصفوفة الصور (base64 data URLs)
     * @param {string} containerId - معرف العنصر الحاوي
     * @returns {Object} { success: boolean, error?: string }
     */
    function render(photos, containerId) {
        const container = document.getElementById(containerId);
        if (!container) {
            return {
                success: false,
                error: 'العنصر الحاوي غير موجود'
            };
        }
        
        // التحقق من وجود صور
        if (!photos || photos.length === 0) {
            container.innerHTML = `
                <div class="gallery-empty">
                    <p>لا توجد صور بعد</p>
                </div>
            `;
            return { success: true };
        }
        
        // حفظ الصور للاستخدام في lightbox
        currentPhotos = photos;
        
        // بناء HTML للمعرض
        const photosHTML = photos.map((photo, index) => {
            return `
                <div class="gallery-item" data-index="${index}">
                    <img src="${photo}" alt="صورة ${index + 1}" class="gallery-image" loading="lazy">
                    <div class="gallery-overlay">
                        <span class="gallery-zoom-icon">🔍</span>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = `
            <div class="gallery-grid">
                ${photosHTML}
            </div>
        `;
        
        // إضافة مستمعي الأحداث
        const galleryItems = container.querySelectorAll('.gallery-item');
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                openLightbox(index);
            });
        });
        
        return { success: true };
    }
    
    /**
     * فتح lightbox لعرض الصورة المكبرة
     * @param {number} photoIndex - فهرس الصورة
     */
    function openLightbox(photoIndex) {
        if (!currentPhotos || currentPhotos.length === 0) {
            return;
        }
        
        currentLightboxIndex = photoIndex;
        
        // إنشاء lightbox
        const lightbox = document.createElement('div');
        lightbox.id = 'gallery-lightbox';
        lightbox.className = 'gallery-lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-overlay"></div>
            <div class="lightbox-content">
                <button class="lightbox-close" aria-label="إغلاق">&times;</button>
                <button class="lightbox-prev" aria-label="السابق">&#10094;</button>
                <img src="${currentPhotos[currentLightboxIndex]}" alt="صورة ${currentLightboxIndex + 1}" class="lightbox-image">
                <button class="lightbox-next" aria-label="التالي">&#10095;</button>
                <div class="lightbox-counter">${currentLightboxIndex + 1} / ${currentPhotos.length}</div>
            </div>
        `;
        
        document.body.appendChild(lightbox);
        
        // منع التمرير في الخلفية
        document.body.style.overflow = 'hidden';
        
        // إضافة مستمعي الأحداث
        const closeBtn = lightbox.querySelector('.lightbox-close');
        const prevBtn = lightbox.querySelector('.lightbox-prev');
        const nextBtn = lightbox.querySelector('.lightbox-next');
        const overlay = lightbox.querySelector('.lightbox-overlay');
        
        closeBtn.addEventListener('click', closeLightbox);
        overlay.addEventListener('click', closeLightbox);
        prevBtn.addEventListener('click', () => navigate('prev'));
        nextBtn.addEventListener('click', () => navigate('next'));
        
        // التنقل بلوحة المفاتيح
        document.addEventListener('keydown', handleKeyboardNavigation);
        
        // إظهار lightbox مع تأثير
        setTimeout(() => {
            lightbox.classList.add('lightbox-active');
        }, 10);
    }
    
    /**
     * إغلاق lightbox
     */
    function closeLightbox() {
        const lightbox = document.getElementById('gallery-lightbox');
        if (!lightbox) {
            return;
        }
        
        // إزالة التأثير
        lightbox.classList.remove('lightbox-active');
        
        // إزالة lightbox بعد انتهاء التأثير
        setTimeout(() => {
            lightbox.remove();
            document.body.style.overflow = '';
            document.removeEventListener('keydown', handleKeyboardNavigation);
        }, 300);
    }
    
    /**
     * التنقل بين الصور
     * @param {string} direction - الاتجاه ('prev' أو 'next')
     */
    function navigate(direction) {
        if (direction === 'prev') {
            currentLightboxIndex = (currentLightboxIndex - 1 + currentPhotos.length) % currentPhotos.length;
        } else if (direction === 'next') {
            currentLightboxIndex = (currentLightboxIndex + 1) % currentPhotos.length;
        }
        
        // تحديث الصورة والعداد
        const lightbox = document.getElementById('gallery-lightbox');
        if (lightbox) {
            const image = lightbox.querySelector('.lightbox-image');
            const counter = lightbox.querySelector('.lightbox-counter');
            
            if (image) {
                image.src = currentPhotos[currentLightboxIndex];
                image.alt = `صورة ${currentLightboxIndex + 1}`;
            }
            
            if (counter) {
                counter.textContent = `${currentLightboxIndex + 1} / ${currentPhotos.length}`;
            }
        }
    }
    
    /**
     * معالجة التنقل بلوحة المفاتيح
     * @param {KeyboardEvent} event - حدث لوحة المفاتيح
     */
    function handleKeyboardNavigation(event) {
        switch (event.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                navigate('next'); // في العربية، السهم الأيسر يذهب للتالي
                break;
            case 'ArrowRight':
                navigate('prev'); // في العربية، السهم الأيمن يذهب للسابق
                break;
        }
    }
    
    /**
     * الحصول على عدد الصور في المعرض
     * @param {string} containerId - معرف العنصر الحاوي
     * @returns {number} عدد الصور
     */
    function getPhotoCount(containerId) {
        const container = document.getElementById(containerId);
        if (!container) {
            return 0;
        }
        
        const photos = container.querySelectorAll('.gallery-item');
        return photos.length;
    }
    
    // واجهة برمجية عامة
    return {
        render,
        openLightbox,
        closeLightbox,
        navigate,
        getPhotoCount
    };
})();

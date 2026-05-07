/**
 * Media Handler Module - معالج الوسائط
 * معالجة الصور والصوت للموقع
 * Graduation VIP Website
 */

const MediaHandler = (function() {
    'use strict';
    
    /**
     * معالجة الصور وتحويلها إلى base64
     * @param {File} file - ملف الصورة
     * @param {number} maxWidth - العرض الأقصى
     * @param {number} maxHeight - الارتفاع الأقصى
     * @returns {Promise<{success: boolean, data?: string, error?: string, message?: string}>}
     */
    function processImage(file, maxWidth = 1200, maxHeight = 1200) {
        return new Promise((resolve) => {
            // التحقق من نوع الملف
            const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                return resolve({
                    success: false,
                    error: 'INVALID_TYPE',
                    message: 'نوع الملف غير مدعوم. يرجى استخدام JPEG أو PNG أو WebP'
                });
            }
            
            // التحقق من حجم الملف (5MB)
            const maxSize = 5 * 1024 * 1024;
            if (file.size > maxSize) {
                return resolve({
                    success: false,
                    error: 'FILE_TOO_LARGE',
                    message: 'حجم الصورة كبير جداً. الحد الأقصى 5 ميجابايت'
                });
            }
            
            // قراءة الملف
            const reader = new FileReader();
            
            reader.onerror = () => {
                resolve({
                    success: false,
                    error: 'READ_ERROR',
                    message: 'فشل قراءة الملف'
                });
            };
            
            reader.onload = (e) => {
                const img = new Image();
                
                img.onerror = () => {
                    resolve({
                        success: false,
                        error: 'LOAD_ERROR',
                        message: 'فشل تحميل الصورة'
                    });
                };
                
                img.onload = () => {
                    try {
                        // حساب الأبعاد الجديدة مع الحفاظ على نسبة العرض
                        let width = img.width;
                        let height = img.height;
                        
                        // حساب نسبة التصغير
                        const widthRatio = maxWidth / width;
                        const heightRatio = maxHeight / height;
                        const ratio = Math.min(widthRatio, heightRatio, 1); // لا نكبر الصورة
                        
                        width = Math.round(width * ratio);
                        height = Math.round(height * ratio);
                        
                        // إنشاء canvas لتغيير حجم الصورة
                        const canvas = document.createElement('canvas');
                        canvas.width = width;
                        canvas.height = height;
                        
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);
                        
                        // تحويل إلى base64
                        const dataUrl = canvas.toDataURL(file.type, 0.9);
                        
                        resolve({
                            success: true,
                            data: dataUrl
                        });
                    } catch (error) {
                        resolve({
                            success: false,
                            error: 'PROCESSING_ERROR',
                            message: 'فشل معالجة الصورة'
                        });
                    }
                };
                
                img.src = e.target.result;
            };
            
            reader.readAsDataURL(file);
        });
    }
    
    /**
     * إنشاء صورة مصغرة من صورة base64
     * @param {string} imageData - بيانات الصورة base64
     * @param {number} size - حجم الصورة المصغرة (مربع)
     * @returns {Promise<{success: boolean, data?: string, error?: string, message?: string}>}
     */
    function createThumbnail(imageData, size = 150) {
        return new Promise((resolve) => {
            if (!imageData || typeof imageData !== 'string') {
                return resolve({
                    success: false,
                    error: 'INVALID_DATA',
                    message: 'بيانات الصورة غير صالحة'
                });
            }
            
            const img = new Image();
            
            img.onerror = () => {
                resolve({
                    success: false,
                    error: 'LOAD_ERROR',
                    message: 'فشل تحميل الصورة'
                });
            };
            
            img.onload = () => {
                try {
                    // إنشاء canvas مربع
                    const canvas = document.createElement('canvas');
                    canvas.width = size;
                    canvas.height = size;
                    
                    const ctx = canvas.getContext('2d');
                    
                    // حساب القص المركزي
                    const sourceSize = Math.min(img.width, img.height);
                    const sourceX = (img.width - sourceSize) / 2;
                    const sourceY = (img.height - sourceSize) / 2;
                    
                    // رسم الصورة مع القص المركزي
                    ctx.drawImage(
                        img,
                        sourceX, sourceY, sourceSize, sourceSize,
                        0, 0, size, size
                    );
                    
                    // تحويل إلى base64
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
                    
                    resolve({
                        success: true,
                        data: dataUrl
                    });
                } catch (error) {
                    resolve({
                        success: false,
                        error: 'PROCESSING_ERROR',
                        message: 'فشل إنشاء الصورة المصغرة'
                    });
                }
            };
            
            img.src = imageData;
        });
    }
    
    /**
     * التحقق من صيغة الصورة
     * @param {File} file - ملف الصورة
     * @returns {{valid: boolean, error?: string, message?: string}}
     */
    function validateImageFormat(file) {
        if (!file) {
            return {
                valid: false,
                error: 'NO_FILE',
                message: 'لم يتم تحديد ملف'
            };
        }
        
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            return {
                valid: false,
                error: 'INVALID_TYPE',
                message: 'نوع الملف غير مدعوم. يرجى استخدام JPEG أو PNG أو WebP'
            };
        }
        
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            return {
                valid: false,
                error: 'FILE_TOO_LARGE',
                message: 'حجم الصورة كبير جداً. الحد الأقصى 5 ميجابايت'
            };
        }
        
        return { valid: true };
    }
    
    /**
     * تحميل ملف صوتي وتحويله إلى base64
     * @param {File} file - ملف الصوت
     * @returns {Promise<{success: boolean, data?: string, error?: string, message?: string}>}
     */
    function loadAudio(file) {
        return new Promise((resolve) => {
            // التحقق من نوع الملف
            const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav'];
            if (!validTypes.includes(file.type)) {
                return resolve({
                    success: false,
                    error: 'INVALID_TYPE',
                    message: 'نوع الملف غير مدعوم. يرجى استخدام MP3 أو WAV'
                });
            }
            
            // التحقق من حجم الملف (10MB)
            const maxSize = 10 * 1024 * 1024;
            if (file.size > maxSize) {
                return resolve({
                    success: false,
                    error: 'FILE_TOO_LARGE',
                    message: 'حجم الملف كبير جداً. الحد الأقصى 10 ميجابايت'
                });
            }
            
            // قراءة الملف
            const reader = new FileReader();
            
            reader.onerror = () => {
                resolve({
                    success: false,
                    error: 'READ_ERROR',
                    message: 'فشل قراءة الملف'
                });
            };
            
            reader.onload = (e) => {
                resolve({
                    success: true,
                    data: e.target.result
                });
            };
            
            reader.readAsDataURL(file);
        });
    }
    
    /**
     * توليد رمز QR من URL بدون مكتبات خارجية
     * @param {string} url - الرابط المراد تحويله لرمز QR
     * @returns {{success: boolean, data?: string, error?: string, message?: string}}
     */
    function generateQRCode(url) {
        try {
            if (!url || typeof url !== 'string') {
                return {
                    success: false,
                    error: 'INVALID_URL',
                    message: 'الرابط غير صالح'
                };
            }
            
            // إنشاء QR Code باستخدام خوارزمية بسيطة
            // نستخدم مصفوفة بيانات QR Code
            const size = 25; // حجم المصفوفة (25x25 modules)
            const pixelSize = 10; // حجم كل module بالبكسل
            const canvasSize = size * pixelSize;
            
            // إنشاء مصفوفة البيانات
            const matrix = createQRMatrix(url, size);
            
            // إنشاء canvas
            const canvas = document.createElement('canvas');
            canvas.width = canvasSize;
            canvas.height = canvasSize;
            
            const ctx = canvas.getContext('2d');
            
            // رسم الخلفية البيضاء
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvasSize, canvasSize);
            
            // رسم المربعات السوداء
            ctx.fillStyle = '#000000';
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    if (matrix[y][x]) {
                        ctx.fillRect(
                            x * pixelSize,
                            y * pixelSize,
                            pixelSize,
                            pixelSize
                        );
                    }
                }
            }
            
            // تحويل إلى base64
            const dataUrl = canvas.toDataURL('image/png');
            
            return {
                success: true,
                data: dataUrl
            };
        } catch (error) {
            return {
                success: false,
                error: 'GENERATION_ERROR',
                message: 'فشل توليد رمز QR'
            };
        }
    }
    
    /**
     * إنشاء مصفوفة QR Code بسيطة
     * هذه خوارزمية مبسطة لتوليد QR Code
     * @param {string} data - البيانات المراد ترميزها
     * @param {number} size - حجم المصفوفة
     * @returns {Array<Array<boolean>>}
     */
    function createQRMatrix(data, size) {
        // إنشاء مصفوفة فارغة
        const matrix = Array(size).fill(null).map(() => Array(size).fill(false));
        
        // إضافة مربعات التحديد (Finder Patterns) في الزوايا الثلاث
        addFinderPattern(matrix, 0, 0); // أعلى اليسار
        addFinderPattern(matrix, size - 7, 0); // أعلى اليمين
        addFinderPattern(matrix, 0, size - 7); // أسفل اليسار
        
        // إضافة خط التوقيت (Timing Pattern)
        for (let i = 8; i < size - 8; i++) {
            matrix[6][i] = (i % 2 === 0);
            matrix[i][6] = (i % 2 === 0);
        }
        
        // ترميز البيانات بشكل بسيط (نمط زجزاج)
        let dataIndex = 0;
        const binaryData = stringToBinary(data);
        
        for (let x = size - 1; x > 0; x -= 2) {
            if (x === 6) x--; // تخطي عمود التوقيت
            
            for (let y = 0; y < size; y++) {
                for (let col = 0; col < 2; col++) {
                    const currentX = x - col;
                    
                    // تخطي المناطق المحجوزة
                    if (!isReservedArea(matrix, currentX, y, size)) {
                        if (dataIndex < binaryData.length) {
                            matrix[y][currentX] = (binaryData[dataIndex] === '1');
                            dataIndex++;
                        }
                    }
                }
            }
        }
        
        return matrix;
    }
    
    /**
     * إضافة مربع التحديد (Finder Pattern)
     * @param {Array<Array<boolean>>} matrix - المصفوفة
     * @param {number} x - الموضع الأفقي
     * @param {number} y - الموضع العمودي
     */
    function addFinderPattern(matrix, x, y) {
        // المربع الخارجي (7x7)
        for (let dy = 0; dy < 7; dy++) {
            for (let dx = 0; dx < 7; dx++) {
                const isEdge = dx === 0 || dx === 6 || dy === 0 || dy === 6;
                const isCenter = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
                matrix[y + dy][x + dx] = isEdge || isCenter;
            }
        }
    }
    
    /**
     * التحقق من المناطق المحجوزة في المصفوفة
     * @param {Array<Array<boolean>>} matrix - المصفوفة
     * @param {number} x - الموضع الأفقي
     * @param {number} y - الموضع العمودي
     * @param {number} size - حجم المصفوفة
     * @returns {boolean}
     */
    function isReservedArea(matrix, x, y, size) {
        // مربعات التحديد
        if ((x < 9 && y < 9) || // أعلى اليسار
            (x >= size - 8 && y < 9) || // أعلى اليمين
            (x < 9 && y >= size - 8)) { // أسفل اليسار
            return true;
        }
        
        // خطوط التوقيت
        if (x === 6 || y === 6) {
            return true;
        }
        
        return false;
    }
    
    /**
     * تحويل النص إلى binary
     * @param {string} str - النص
     * @returns {string}
     */
    function stringToBinary(str) {
        let binary = '';
        for (let i = 0; i < str.length; i++) {
            const charCode = str.charCodeAt(i);
            const charBinary = charCode.toString(2).padStart(8, '0');
            binary += charBinary;
        }
        return binary;
    }
    
    // واجهة برمجية عامة
    return {
        processImage,
        createThumbnail,
        validateImageFormat,
        loadAudio,
        generateQRCode
    };
})();

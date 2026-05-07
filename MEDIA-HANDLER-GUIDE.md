# دليل معالج الوسائط (Media Handler)

## نظرة عامة

معالج الوسائط هو وحدة JavaScript نقية (بدون مكتبات خارجية) لمعالجة الصور والصوت وتوليد رموز QR.

## الوظائف المتاحة

### 1. معالجة الصور - `processImage(file, maxWidth, maxHeight)`

تقوم بمعالجة الصور وتحويلها إلى base64 مع تغيير الحجم والحفاظ على نسبة العرض.

**المعاملات:**
- `file` (File): ملف الصورة
- `maxWidth` (number): العرض الأقصى (افتراضي: 1200)
- `maxHeight` (number): الارتفاع الأقصى (افتراضي: 1200)

**الإرجاع:** Promise<{success, data?, error?, message?}>

**مثال:**
```javascript
const fileInput = document.getElementById('imageInput');
const file = fileInput.files[0];

const result = await MediaHandler.processImage(file, 800, 800);
if (result.success) {
    console.log('الصورة المعالجة:', result.data);
    // استخدام result.data كـ src للصورة
    document.getElementById('myImage').src = result.data;
} else {
    console.error('خطأ:', result.message);
}
```

**القيود:**
- الصيغ المدعومة: JPEG, PNG, WebP
- الحجم الأقصى: 5 ميجابايت
- يحافظ على نسبة العرض الأصلية
- جودة الضغط: 90%

---

### 2. إنشاء صورة مصغرة - `createThumbnail(imageData, size)`

تقوم بإنشاء صورة مصغرة مربعة من صورة base64.

**المعاملات:**
- `imageData` (string): بيانات الصورة بصيغة base64
- `size` (number): حجم الصورة المصغرة (افتراضي: 150)

**الإرجاع:** Promise<{success, data?, error?, message?}>

**مثال:**
```javascript
// بعد معالجة الصورة
const processedImage = await MediaHandler.processImage(file);
if (processedImage.success) {
    // إنشاء صورة مصغرة
    const thumbnail = await MediaHandler.createThumbnail(processedImage.data, 100);
    if (thumbnail.success) {
        document.getElementById('thumbnail').src = thumbnail.data;
    }
}
```

**الميزات:**
- قص مركزي للصورة
- إنشاء صورة مربعة
- جودة الضغط: 85%

---

### 3. التحقق من صيغة الصورة - `validateImageFormat(file)`

تقوم بالتحقق من صيغة وحجم الصورة قبل المعالجة.

**المعاملات:**
- `file` (File): ملف الصورة

**الإرجاع:** {valid, error?, message?}

**مثال:**
```javascript
const file = fileInput.files[0];
const validation = MediaHandler.validateImageFormat(file);

if (validation.valid) {
    console.log('الصورة صالحة، يمكن المتابعة');
    // معالجة الصورة
} else {
    alert(validation.message);
}
```

**التحققات:**
- وجود الملف
- نوع الملف (JPEG/PNG/WebP)
- حجم الملف (حد أقصى 5MB)

---

### 4. تحميل الصوت - `loadAudio(file)`

تقوم بتحميل ملف صوتي وتحويله إلى base64.

**المعاملات:**
- `file` (File): ملف الصوت

**الإرجاع:** Promise<{success, data?, error?, message?}>

**مثال:**
```javascript
const audioFile = audioInput.files[0];
const result = await MediaHandler.loadAudio(audioFile);

if (result.success) {
    // إنشاء عنصر صوتي
    const audio = new Audio(result.data);
    audio.play();
} else {
    console.error('خطأ:', result.message);
}
```

**القيود:**
- الصيغ المدعومة: MP3, WAV
- الحجم الأقصى: 10 ميجابايت

---

### 5. توليد رمز QR - `generateQRCode(url)`

تقوم بتوليد رمز QR من URL بدون استخدام مكتبات خارجية.

**المعاملات:**
- `url` (string): الرابط المراد تحويله لرمز QR

**الإرجاع:** {success, data?, error?, message?}

**مثال:**
```javascript
const url = 'https://ahmad2024.graduation.site';
const result = MediaHandler.generateQRCode(url);

if (result.success) {
    // عرض رمز QR
    document.getElementById('qrCode').src = result.data;
    
    // أو تحميله كصورة
    const link = document.createElement('a');
    link.href = result.data;
    link.download = 'qr-code.png';
    link.click();
} else {
    console.error('خطأ:', result.message);
}
```

**الميزات:**
- خوارزمية QR Code مبسطة
- بدون مكتبات خارجية
- حجم المصفوفة: 25x25
- حجم البكسل: 10px
- الصيغة: PNG

---

## ملفات الاختبار

### 1. `test-media-handler.html`
ملف اختبار شامل لجميع الوظائف مع واجهة مستخدم تفاعلية.

**كيفية الاستخدام:**
1. افتح الملف في المتصفح
2. اختبر كل وظيفة على حدة
3. ارفع الملفات المطلوبة
4. شاهد النتائج

### 2. `test-qr-simple.html`
ملف اختبار بسيط لتوليد رموز QR.

**كيفية الاستخدام:**
1. افتح الملف في المتصفح
2. أدخل الرابط
3. اضغط على "توليد رمز QR"
4. شاهد النتيجة

---

## معالجة الأخطاء

جميع الوظائف تُرجع كائن يحتوي على:
- `success` (boolean): هل نجحت العملية؟
- `data` (string): البيانات الناتجة (في حالة النجاح)
- `error` (string): رمز الخطأ (في حالة الفشل)
- `message` (string): رسالة الخطأ بالعربية (في حالة الفشل)

**أنواع الأخطاء:**
- `INVALID_TYPE`: نوع الملف غير مدعوم
- `FILE_TOO_LARGE`: حجم الملف كبير جداً
- `READ_ERROR`: فشل قراءة الملف
- `LOAD_ERROR`: فشل تحميل الصورة
- `PROCESSING_ERROR`: فشل معالجة الصورة
- `INVALID_DATA`: بيانات غير صالحة
- `NO_FILE`: لم يتم تحديد ملف
- `INVALID_URL`: رابط غير صالح
- `GENERATION_ERROR`: فشل توليد رمز QR

---

## التقنيات المستخدمة

1. **FileReader API**: لقراءة الملفات من المستخدم
2. **Canvas API**: لمعالجة الصور وتغيير حجمها
3. **Image API**: لتحميل الصور
4. **خوارزمية QR Code**: تنفيذ مبسط بدون مكتبات خارجية

---

## أمثلة عملية

### مثال 1: رفع صورة الخريج
```javascript
async function uploadGraduatePhoto() {
    const fileInput = document.getElementById('photoInput');
    const file = fileInput.files[0];
    
    // التحقق من الصيغة
    const validation = MediaHandler.validateImageFormat(file);
    if (!validation.valid) {
        alert(validation.message);
        return;
    }
    
    // معالجة الصورة
    const result = await MediaHandler.processImage(file, 800, 800);
    if (result.success) {
        // حفظ في localStorage
        localStorage.setItem('graduatePhoto', result.data);
        
        // عرض الصورة
        document.getElementById('preview').src = result.data;
    } else {
        alert(result.message);
    }
}
```

### مثال 2: رفع موسيقى الخلفية
```javascript
async function uploadBackgroundMusic() {
    const fileInput = document.getElementById('musicInput');
    const file = fileInput.files[0];
    
    // تحميل الصوت
    const result = await MediaHandler.loadAudio(file);
    if (result.success) {
        // حفظ في localStorage
        localStorage.setItem('backgroundMusic', result.data);
        
        // تشغيل الموسيقى
        const audio = new Audio(result.data);
        audio.loop = true;
        audio.volume = 0.5;
        audio.play();
    } else {
        alert(result.message);
    }
}
```

### مثال 3: توليد رمز QR للمشاركة
```javascript
function generateShareQR() {
    const subdomain = 'ahmad2024';
    const url = `https://${subdomain}.graduation.site`;
    
    const result = MediaHandler.generateQRCode(url);
    if (result.success) {
        // عرض رمز QR
        document.getElementById('qrCode').src = result.data;
        
        // إضافة زر تحميل
        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = 'تحميل رمز QR';
        downloadBtn.onclick = () => {
            const link = document.createElement('a');
            link.href = result.data;
            link.download = `${subdomain}-qr.png`;
            link.click();
        };
        document.body.appendChild(downloadBtn);
    }
}
```

---

## الأداء والتحسينات

### نصائح للأداء:
1. **ضغط الصور**: استخدم `processImage` لتقليل حجم الصور قبل التخزين
2. **الصور المصغرة**: استخدم `createThumbnail` لإنشاء نسخ صغيرة للمعاينة
3. **التحقق المسبق**: استخدم `validateImageFormat` قبل المعالجة لتوفير الوقت
4. **التحميل الكسول**: لا تحمل جميع الصور دفعة واحدة

### حدود localStorage:
- الحد الأقصى: 5-10 ميجابايت (يختلف حسب المتصفح)
- الصور base64 تزيد الحجم بنسبة ~33%
- استخدم الضغط والصور المصغرة لتوفير المساحة

---

## المتطلبات المحققة

- ✅ **3.3**: دعم صيغ الصور (JPEG/PNG/WebP) حتى 5MB
- ✅ **3.4**: الحفاظ على نسبة العرض عند تغيير حجم الصور
- ✅ **6.3**: دعم صيغ الصوت (MP3/WAV) حتى 10MB
- ✅ **7.4**: دعم رفع صور الجامعة
- ✅ **13.2**: ضغط الصور لتحسين الأداء
- ✅ **17.4**: توليد رمز QR بدون مكتبات خارجية

---

## الدعم والتوافق

**المتصفحات المدعومة:**
- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

**APIs المطلوبة:**
- FileReader API
- Canvas API
- Promise API

---

## الخلاصة

معالج الوسائط هو وحدة قوية ومرنة لمعالجة الصور والصوت بدون الحاجة لمكتبات خارجية. جميع الوظائف تتضمن معالجة شاملة للأخطاء ورسائل واضحة بالعربية.

للمزيد من المعلومات، راجع ملف `TASK-5.1-COMPLETED.md`.

# دليل استخدام Storage API

## نظرة عامة

وحدة التخزين توفر واجهة برمجية كاملة لإدارة بيانات مواقع التخرج في localStorage.

## الاستخدام الأساسي

### 1. حفظ موقع جديد

```javascript
const result = Storage.saveSite('ahmad2024', {
    template: 'vip-page',
    graduateData: {
        name: 'أحمد محمد',
        photo: 'data:image/jpeg;base64,...',
        welcomeMessage: 'مرحباً بكم في حفل تخرجي',
        graduationDate: '2024-06-15T10:00:00Z',
        successQuote: 'النهاية مجرد بداية جديدة',
        universityPhotos: [],
        backgroundMusic: null
    }
});

if (result.success) {
    console.log('تم حفظ الموقع بنجاح');
} else {
    console.error('خطأ:', result.error);
}
```

### 2. تحميل موقع

```javascript
const result = Storage.loadSite('ahmad2024');

if (result.success && result.data) {
    console.log('بيانات الموقع:', result.data);
    console.log('اسم الخريج:', result.data.graduateData.name);
} else if (result.success && !result.data) {
    console.log('الموقع غير موجود');
} else {
    console.error('خطأ:', result.error);
}
```

### 3. التحقق من وجود موقع

```javascript
if (Storage.siteExists('ahmad2024')) {
    console.log('الموقع موجود');
} else {
    console.log('الموقع غير موجود');
}
```

### 4. حفظ رسالة

```javascript
const result = Storage.saveMessage('ahmad2024', {
    text: 'مبروك التخرج يا أحمد! نتمنى لك مستقبلاً مشرقاً',
    type: 'guest-message' // اختياري، القيمة الافتراضية 'guest-message'
});

if (result.success) {
    console.log('تم حفظ الرسالة بمعرف:', result.messageId);
} else {
    console.error('خطأ:', result.error);
}
```

### 5. الحصول على الرسائل

```javascript
const result = Storage.getMessages('ahmad2024');

if (result.success) {
    console.log(`عدد الرسائل: ${result.data.length}`);
    result.data.forEach(msg => {
        console.log(`${msg.text} - ${msg.timestamp}`);
    });
} else {
    console.error('خطأ:', result.error);
}
```

### 6. زيادة عداد الزوار

```javascript
const result = Storage.incrementVisitorCount('ahmad2024');

if (result.success) {
    console.log('عدد الزوار الجديد:', result.count);
} else {
    console.error('خطأ:', result.error);
}
```

### 7. الحصول على عدد الزوار

```javascript
const result = Storage.getVisitorCount('ahmad2024');

if (result.success) {
    console.log('عدد الزوار:', result.count);
} else {
    console.error('خطأ:', result.error);
}
```

### 8. حذف موقع

```javascript
const result = Storage.deleteSite('ahmad2024');

if (result.success) {
    console.log('تم حذف الموقع بنجاح');
} else {
    console.error('خطأ:', result.error);
}
```

### 9. الحصول على جميع النطاقات الفرعية

```javascript
const subdomains = Storage.getAllSubdomains();
console.log('المواقع المتاحة:', subdomains);
// ['ahmad2024', 'sara2024', 'mohammed2024']
```

## معالجة الأخطاء

جميع الوظائف ترجع object بنفس البنية:

```javascript
{
    success: boolean,    // true إذا نجحت العملية
    data: any,          // البيانات المطلوبة (للوظائف التي تقرأ البيانات)
    count: number,      // العدد (لوظائف العداد)
    messageId: string,  // معرف الرسالة (لوظيفة saveMessage)
    error: string|null  // رسالة الخطأ إذا فشلت العملية
}
```

### أمثلة على رسائل الخطأ:

- `"النطاق الفرعي غير صالح"` - عند تمرير subdomain غير صحيح
- `"بيانات الموقع غير صالحة"` - عند تمرير siteData غير صحيح
- `"الموقع غير موجود"` - عند محاولة الوصول لموقع غير موجود
- `"التخزين المحلي غير متاح. قد تكون في وضع التصفح الخاص."` - localStorage معطل
- `"البيانات كبيرة جداً. يرجى تقليل حجم الصور أو عدد الرسائل."` - البيانات تتجاوز 5MB
- `"مساحة التخزين ممتلئة. يرجى حذف بعض البيانات أو استخدام صور أصغر."` - localStorage ممتلئ
- `"البيانات المحفوظة تالفة. يرجى مسح البيانات والمحاولة مرة أخرى."` - خطأ في JSON parsing

## هيكل البيانات

### بنية الموقع الكاملة:

```javascript
{
    subdomain: "ahmad2024",
    template: "vip-page",
    graduateData: {
        name: "أحمد محمد",
        photo: "data:image/jpeg;base64,...",
        welcomeMessage: "مرحباً بكم",
        graduationDate: "2024-06-15T10:00:00Z",
        successQuote: "النهاية مجرد بداية",
        universityPhotos: ["data:image/jpeg;base64,..."],
        backgroundMusic: "data:audio/mp3;base64,..."
    },
    messages: [
        {
            id: "msg_1234567890_abc123",
            text: "مبروك التخرج!",
            timestamp: "2024-05-01T14:30:00.000Z",
            type: "guest-message"
        }
    ],
    challengeResponses: [],
    visitorCount: 42,
    createdAt: "2024-04-01T12:00:00.000Z",
    updatedAt: "2024-05-01T14:30:00.000Z"
}
```

## نصائح الاستخدام

### 1. التحقق من النجاح دائماً

```javascript
const result = Storage.saveSite(subdomain, data);
if (!result.success) {
    // معالجة الخطأ
    alert(result.error);
    return;
}
// متابعة العمل
```

### 2. التحقق من وجود البيانات

```javascript
const result = Storage.loadSite(subdomain);
if (result.success && result.data) {
    // الموقع موجود
} else if (result.success && !result.data) {
    // الموقع غير موجود
} else {
    // خطأ في التحميل
}
```

### 3. استخدام try-catch للأمان

```javascript
try {
    const result = Storage.saveSite(subdomain, data);
    if (!result.success) {
        throw new Error(result.error);
    }
} catch (error) {
    console.error('فشل حفظ الموقع:', error);
}
```

### 4. التحقق من المساحة قبل حفظ صور كبيرة

```javascript
// قبل حفظ صور كبيرة، تحقق من المساحة
const testResult = Storage.saveSite(subdomain, largeData);
if (!testResult.success && testResult.error.includes('كبيرة جداً')) {
    // اطلب من المستخدم تقليل حجم الصور
    alert('الصور كبيرة جداً. يرجى استخدام صور أصغر.');
}
```

## الاختبار

لاختبار الوحدة، افتح أحد ملفات الاختبار في المتصفح:

- `test-storage.html` - اختبارات تفاعلية كاملة
- `test-storage-simple.html` - اختبار سريع

أو شغل الاختبارات الآلية:

```bash
node verify-storage.js
```

## الحدود والقيود

- **حجم localStorage**: عادة 5-10MB لكل domain
- **تحذير عند 5MB**: الوحدة تحذر عند تجاوز 5MB
- **الصور**: يُنصح بضغط الصور قبل الحفظ
- **التصفح الخاص**: localStorage قد يكون معطلاً في وضع التصفح الخاص

## الدعم

للمزيد من المعلومات، راجع:
- `TASK-3.1-COMPLETED.md` - توثيق المهمة الكاملة
- `js/storage.js` - الكود المصدري مع التعليقات

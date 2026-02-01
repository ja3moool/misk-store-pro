# 🛍️ Misk Store Pro

متجر إلكتروني احترافي مع Backend وFrontend منفصلين وأمان عالي.

## ✨ المميزات

### Backend (Node.js + Express + MongoDB)
- ✅ REST API كامل
- ✅ مصادقة JWT آمنة
- ✅ تشفير كلمات المرور بـ bcrypt
- ✅ حماية من الهجمات (Helmet, Rate Limiting, XSS)
- ✅ رفع الصور مع معالجة Sharp
- ✅ إشعارات Telegram للطلبات
- ✅ فلترة وبحث متقدم

### Frontend (React + TypeScript + Tailwind)
- ✅ تصميم متجاوب بالكامل
- ✅ Dark/Light Mode
- ✅ إدارة الحالة بـ Zustand
- ✅ سلة مشتريات كاملة
- ✅ قائمة مفضلة
- ✅ إتمام طلب مع التحقق

## 🚀 التشغيل السريع

### باستخدام Docker (موصى به)

```bash
# clone المشروع
cd misk-store-pro

# تشغيل الخدمات
docker-compose up -d

# إضافة بيانات تجريبية
docker-compose exec backend npm run seed
```

### التشغيل المحلي

#### Backend
```bash
cd backend
npm install
# أنشئ ملف .env واضف إعداداتك
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 📁 هيكل المشروع

```
misk-store-pro/
├── backend/
│   ├── models/          # نماذج MongoDB
│   ├── routes/          # مسارات API
│   ├── middleware/      # Middleware (Auth, Validation, Error)
│   ├── scripts/         # سكربتات (Seed)
│   ├── server.js        # نقطة الدخول
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/         # دوال API
│   │   ├── components/  # مكونات React
│   │   ├── pages/       # صفحات
│   │   ├── store/       # Zustand Store
│   │   └── types/       # أنواع TypeScript
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

## 🔐 بيانات الدخول الافتراضية

### Admin Panel
- **Username:** admin
- **Password:** admin123

## 📡 API Endpoints

### المنتجات
- `GET /api/products` - جميع المنتجات
- `GET /api/products/:id` - منتج واحد
- `POST /api/products` - إنشاء منتج (Admin)
- `PUT /api/products/:id` - تحديث منتج (Admin)
- `DELETE /api/products/:id` - حذف منتج (Admin)

### الطلبات
- `GET /api/orders` - جميع الطلبات (Admin)
- `POST /api/orders` - إنشاء طلب
- `GET /api/orders/track/:orderNumber` - تتبع طلب

### المصادقة
- `POST /api/auth/login` - تسجيل الدخول

## 🛡️ الأمان

- ✅ JWT Tokens مع انتهاء صلاحية
- ✅ تشفير كلمات المرور
- ✅ Rate Limiting
- ✅ Helmet Headers
- ✅ CORS Protection
- ✅ XSS Protection
- ✅ HPP Protection

## 📱 الصفحات المتوفرة

- 🏠 الرئيسية - عرض المنتجات المميزة
- 🛍️ المنتجات - فلترة وبحث
- 🛒 السلة - إدارة المشتريات
- 💳 إتمام الطلب - نموذج الشراء
- ❤️ المفضلة - حفظ المنتجات
- 📦 تتبع الطلب - معرفة حالة الطلب

## 🔧 المتطلبات

- Node.js 18+
- MongoDB 6+
- Docker & Docker Compose (اختياري)

## 📄 الترخيص

MIT License

---

**صُمم بـ ❤️ لـ Misk Store**

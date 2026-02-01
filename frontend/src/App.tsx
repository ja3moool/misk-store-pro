import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HomePage } from '@/pages/HomePage';
import { ProductsPage } from '@/pages/ProductsPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { useAuthStore } from '@/store';

// Placeholder pages (will be created)
function WishlistPage() {
  return (
    <div className="min-h-screen pt-32 pb-16 text-center">
      <h1 className="text-3xl font-bold">قائمة المفضلة</h1>
      <p className="text-muted-foreground mt-4">قريباً...</p>
    </div>
  );
}

function TrackOrderPage() {
  return (
    <div className="min-h-screen pt-32 pb-16 text-center">
      <h1 className="text-3xl font-bold">تتبع الطلب</h1>
      <p className="text-muted-foreground mt-4">قريباً...</p>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="min-h-screen pt-32 pb-16 text-center">
      <h1 className="text-3xl font-bold">من نحن</h1>
      <p className="text-muted-foreground mt-4">قريباً...</p>
    </div>
  );
}

function ContactPage() {
  return (
    <div className="min-h-screen pt-32 pb-16 text-center">
      <h1 className="text-3xl font-bold">اتصل بنا</h1>
      <p className="text-muted-foreground mt-4">قريباً...</p>
    </div>
  );
}

function BlogPage() {
  return (
    <div className="min-h-screen pt-32 pb-16 text-center">
      <h1 className="text-3xl font-bold">المدونة</h1>
      <p className="text-muted-foreground mt-4">قريباً...</p>
    </div>
  );
}

function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">لوحة التحكم</h1>
        <p className="text-muted-foreground">قريباً...</p>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="min-h-screen pt-32 pb-16 text-center">
      <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-4">الصفحة غير موجودة</h2>
      <p className="text-muted-foreground mb-8">
        الصفحة التي تبحث عنها غير موجودة
      </p>
      <a href="/" className="text-primary hover:underline">
        العودة للرئيسية
      </a>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground" dir="rtl">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/track" element={<TrackOrderPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <Toaster position="top-center" richColors />
      </div>
    </BrowserRouter>
  );
}

export default App;

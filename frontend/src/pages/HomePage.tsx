import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Hero } from '@/components/Hero';
import { ProductCard } from '@/components/ProductCard';
import { productApi } from '@/api';
import type { Product } from '@/types';

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [featuredRes, newRes] = await Promise.all([
          productApi.getFeaturedProducts(),
          productApi.getProducts({ limit: 4, sort: '-createdAt' }),
        ]);

        if (featuredRes.success) {
          setFeaturedProducts(featuredRes.data);
        }
        if (newRes.success) {
          setNewProducts(newRes.data.products || []);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen">
      <Hero />

      {/* Featured Products */}
      <section className="py-16 container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">منتجاتنا المميزة</h2>
            <p className="text-muted-foreground">
              اكتشف أفضل منتجاتنا المختارة بعناية
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/products?featured=true">
              عرض الكل
              <ArrowLeft className="w-4 h-4 mr-2" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            لا توجد منتجات مميزة حالياً
          </div>
        )}
      </section>

      {/* Brands Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">علاماتنا التجارية</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Nouve Life */}
            <Link
              to="/products?brand=Nouve+Life"
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 p-8 hover:shadow-xl transition-all"
            >
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2">Nouve Life</h3>
                <p className="text-muted-foreground mb-4">
                  منتجات عناية بالبشرة والشعر من أجود المكونات الطبيعية
                </p>
                <Button variant="outline" size="sm">
                  استكشف المنتجات
                </Button>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>

            {/* KABOORA */}
            <Link
              to="/products?brand=KABOORA"
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 p-8 hover:shadow-xl transition-all"
            >
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2">KABOORA</h3>
                <p className="text-muted-foreground mb-4">
                  قهوة عربية فاخرة محمصة بعناية فائقة
                </p>
                <Button variant="outline" size="sm">
                  استكشف المنتجات
                </Button>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </div>
        </div>
      </section>

      {/* New Products */}
      <section className="py-16 container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">وصل حديثاً</h2>
            <p className="text-muted-foreground">
              أحدث المنتجات المضافة إلى متجرنا
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/products">
              عرض الكل
              <ArrowLeft className="w-4 h-4 mr-2" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : newProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            لا توجد منتجات جديدة حالياً
          </div>
        )}
      </section>

      {/* Features */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">لماذا تختارنا؟</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: '✓',
                title: 'منتجات أصلية 100%',
                description: 'جميع منتجاتنا معتمدة ومضمونة من العلامات التجارية الرسمية',
              },
              {
                icon: '🚚',
                title: 'توصيل سريع',
                description: 'نوصل لجميع محافظات العراق خلال 2-5 أيام عمل',
              },
              {
                icon: '💰',
                title: 'دفع آمن',
                description: 'ادفع عند الاستلام براحة وأمان',
              },
              {
                icon: '🔄',
                title: 'ضمان الاسترجاع',
                description: 'استرجاع مجاني خلال 7 أيام',
              },
              {
                icon: '👥',
                title: '+5000 عميل سعيد',
                description: 'ثقة آلاف العملاء في جميع أنحاء العراق',
              },
              {
                icon: '⭐',
                title: 'تقييم 4.8/5',
                description: 'من تقييمات عملائنا الكرام',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="p-6 rounded-xl bg-background border hover:shadow-lg transition-shadow"
              >
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-3xl mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ShoppingBag, Instagram } from 'lucide-react';

const words = ['نضارة', 'إشراق', 'حيوية'];

export function Hero() {
  const [currentWord, setCurrentWord] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % words.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-primary/10" />

      {/* Animated Circles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        {/* Animated Word */}
        <div className="h-20 mb-4">
          <h1 className="text-5xl md:text-7xl font-bold">
            <span
              key={currentWord}
              className="inline-block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-4 duration-500"
            >
              {words[currentWord]}
            </span>
          </h1>
        </div>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-muted-foreground mb-2">
          مع مستحضرات مسك تزيدُ ثقتك
        </p>

        {/* Description */}
        <p className="text-muted-foreground max-w-xl mx-auto mb-8">
          وكيل معتمد لأرقى منتجات العناية والقهوة العربية | البصرة - العراق
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button asChild size="lg" className="min-w-[200px]">
            <Link to="/products">
              <ShoppingBag className="w-5 h-5 ml-2" />
              تسوق الآن
            </Link>
          </Button>

          <Button asChild variant="outline" size="lg" className="min-w-[200px]">
            <Link to="/products">
              <ArrowLeft className="w-5 h-5 ml-2" />
              عرض جميع المنتجات
            </Link>
          </Button>

          <Button
            asChild
            variant="secondary"
            size="lg"
            className="min-w-[200px]"
          >
            <a
              href="https://instagram.com/_9lolo9"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram className="w-5 h-5 ml-2" />
              تابعنا على Instagram
            </a>
          </Button>
        </div>

        {/* Trust Badges */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {[
            { icon: '✓', text: 'منتجات أصلية 100%' },
            { icon: '🚚', text: 'توصيل سريع' },
            { icon: '💰', text: 'دفع عند الاستلام' },
            { icon: '🔄', text: 'ضمان استرجاع' },
          ].map((badge, index) => (
            <div
              key={index}
              className="flex items-center gap-2 justify-center p-3 rounded-lg bg-background/80 backdrop-blur-sm border"
            >
              <span className="text-2xl">{badge.icon}</span>
              <span className="text-sm font-medium">{badge.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

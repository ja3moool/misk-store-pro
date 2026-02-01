import { Link } from 'react-router-dom';
import { Instagram, Phone, Mail, MapPin, Clock } from 'lucide-react';

const footerLinks = {
  shop: [
    { name: 'جميع المنتجات', href: '/products' },
    { name: 'منتجات Nouve Life', href: '/products?brand=Nouve+Life' },
    { name: 'منتجات KABOORA', href: '/products?brand=KABOORA' },
    { name: 'العروض الخاصة', href: '/products?featured=true' },
  ],
  support: [
    { name: 'تتبع الطلب', href: '/track' },
    { name: 'الأسئلة الشائعة', href: '/faq' },
    { name: 'سياسة الإرجاع', href: '/returns' },
    { name: 'تواصل معنا', href: '/contact' },
  ],
  company: [
    { name: 'من نحن', href: '/about' },
    { name: 'المدونة', href: '/blog' },
    { name: 'العلامات التجارية', href: '/brands' },
    { name: 'سياسة الخصوصية', href: '/privacy' },
  ],
};

export function Footer() {
  return (
    <footer className="bg-muted/50 border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/60 rounded-xl flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">م</span>
              </div>
              <div>
                <h2 className="font-bold text-xl">Misk Store</h2>
                <p className="text-xs text-muted-foreground">متجر مسك</p>
              </div>
            </Link>
            <p className="text-muted-foreground mb-4 max-w-sm">
              وكيل معتمد لأرقى منتجات العناية والقهوة العربية في العراق. نقدم منتجات
              أصلية 100% بأسعار منافسة.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://instagram.com/_9lolo9"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="tel:+9647701234567"
                className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Phone className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-semibold mb-4">التسوق</h3>
            <ul className="space-y-2">
              {footerLinks.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-semibold mb-4">الدعم</h3>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-semibold mb-4">الشركة</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12 pt-8 border-t">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-medium">الموقع</p>
              <p className="text-sm text-muted-foreground">البصرة، العراق</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-medium">الهاتف</p>
              <p className="text-sm text-muted-foreground" dir="ltr">
                0770 123 4567
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-medium">البريد</p>
              <p className="text-sm text-muted-foreground">info@miskstore.com</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-medium">ساعات العمل</p>
              <p className="text-sm text-muted-foreground">9 ص - 9 م</p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Misk Store. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}

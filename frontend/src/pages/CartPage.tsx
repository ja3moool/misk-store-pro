import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCartStore } from '@/store';

export function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeFromCart, getTotalPrice, getDeliveryFee, getFinalTotal } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-16">
        <div className="container mx-auto px-4 text-center">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">السلة فارغة</h1>
          <p className="text-muted-foreground mb-6">
            لم تضف أي منتجات إلى السلة بعد
          </p>
          <Button asChild>
            <Link to="/products">
              <ArrowLeft className="w-4 h-4 ml-2" />
              مواصلة التسوق
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">سلة المشتريات</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="flex-1 space-y-4">
            {items.map((item) => (
              <Card key={item.product._id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {/* Image */}
                    <Link
                      to={`/products/${item.product._id}`}
                      className="w-24 h-24 flex-shrink-0"
                    >
                      <img
                        src={item.product.images[0]?.url || '/placeholder-product.jpg'}
                        alt={item.product.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product._id}`}
                        className="font-semibold hover:text-primary transition-colors line-clamp-2"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.product.brand}
                      </p>
                      <p className="font-bold text-primary mt-2">
                        {item.product.price.toLocaleString()} د.ع
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col items-end justify-between">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => removeFromCart(item.product._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.product._id, item.quantity - 1)
                          }
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.product._id, item.quantity + 1)
                          }
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Button variant="outline" asChild className="w-full">
              <Link to="/products">
                <ArrowLeft className="w-4 h-4 ml-2" />
                مواصلة التسوق
              </Link>
            </Button>
          </div>

          {/* Order Summary */}
          <div className="lg:w-80">
            <Card className="sticky top-32">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">ملخص الطلب</h2>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">المجموع الفرعي</span>
                    <span>{getTotalPrice().toLocaleString()} د.ع</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">رسوم التوصيل</span>
                    <span>
                      {getDeliveryFee() === 0 ? (
                        <span className="text-green-500">مجاني</span>
                      ) : (
                        `${getDeliveryFee().toLocaleString()} د.ع`
                      )}
                    </span>
                  </div>

                  {getDeliveryFee() === 0 && (
                    <p className="text-xs text-green-500">
                      🎉 لقد حصلت على توصيل مجاني!
                    </p>
                  )}

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>الإجمالي</span>
                    <span className="text-primary">
                      {getFinalTotal().toLocaleString()} د.ع
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full mt-6"
                  size="lg"
                  onClick={() => navigate('/checkout')}
                >
                  إتمام الطلب
                </Button>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  الشحن والضرائب محسوبة عند إتمام الطلب
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

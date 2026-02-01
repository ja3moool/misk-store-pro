import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle, CreditCard, Banknote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { orderApi } from '@/api';
import { useCartStore } from '@/store';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getTotalPrice, getDeliveryFee, getFinalTotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: '',
    paymentMethod: 'cash' as 'cash' | 'electronic',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'الاسم مطلوب';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'رقم الهاتف مطلوب';
    } else if (!/^07[3-9][0-9]{8}$/.test(formData.phone)) {
      newErrors.phone = 'رقم الهاتف غير صحيح (يجب أن يبدأ بـ 07 ويتكون من 11 رقم)';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'العنوان مطلوب';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await orderApi.createOrder({
        customer: {
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          notes: formData.notes,
        },
        items: items.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
        })),
        paymentMethod: formData.paymentMethod,
      });

      if (response.success) {
        setOrderNumber(response.data.orderNumber);
        setOrderComplete(true);
        clearCart();
        toast.success('تم إنشاء الطلب بنجاح!');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إنشاء الطلب');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !orderComplete) {
    navigate('/cart');
    return null;
  }

  if (orderComplete) {
    return (
      <div className="min-h-screen pt-32 pb-16">
        <div className="container mx-auto px-4 max-w-md text-center">
          <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="text-2xl font-bold mb-2">تم إرسال الطلب بنجاح!</h1>
          <p className="text-muted-foreground mb-6">
            شكراً لك على طلبك. سنتواصل معك قريباً لتأكيد الطلب.
          </p>

          <Card className="mb-6">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-2">رقم الطلب</p>
              <p className="text-2xl font-bold text-primary">{orderNumber}</p>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-3">
            <Button asChild>
              <a href={`https://wa.me/?text=طلبي رقم: ${orderNumber}`} target="_blank" rel="noopener noreferrer">
                مشاركة عبر واتساب
              </a>
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              العودة للرئيسية
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">إتمام الطلب</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Checkout Form */}
          <div className="flex-1">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Info */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">معلومات العميل</h2>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">الاسم الكامل *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className={errors.name ? 'border-destructive' : ''}
                      />
                      {errors.name && (
                        <p className="text-sm text-destructive mt-1">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="phone">رقم الهاتف *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="07XXXXXXXX"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className={errors.phone ? 'border-destructive' : ''}
                        dir="ltr"
                      />
                      {errors.phone && (
                        <p className="text-sm text-destructive mt-1">{errors.phone}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="address">العنوان الكامل *</Label>
                      <Textarea
                        id="address"
                        placeholder="المحافظة، المنطقة، أقرب نقطة دالة"
                        value={formData.address}
                        onChange={(e) =>
                          setFormData({ ...formData, address: e.target.value })
                        }
                        className={errors.address ? 'border-destructive' : ''}
                        rows={3}
                      />
                      {errors.address && (
                        <p className="text-sm text-destructive mt-1">
                          {errors.address}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                      <Textarea
                        id="notes"
                        placeholder="أي ملاحظات خاصة بالطلب"
                        value={formData.notes}
                        onChange={(e) =>
                          setFormData({ ...formData, notes: e.target.value })
                        }
                        rows={2}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">طريقة الدفع</h2>

                  <RadioGroup
                    value={formData.paymentMethod}
                    onValueChange={(value: 'cash' | 'electronic') =>
                      setFormData({ ...formData, paymentMethod: value })
                    }
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-4 space-x-reverse p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value="cash" id="cash" />
                      <Label htmlFor="cash" className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-3">
                          <Banknote className="w-6 h-6 text-primary" />
                          <div>
                            <p className="font-medium">الدفع نقداً عند الاستلام</p>
                            <p className="text-sm text-muted-foreground">
                              ادفع عند استلام طلبك
                            </p>
                          </div>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-4 space-x-reverse p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors opacity-50">
                      <RadioGroupItem value="electronic" id="electronic" disabled />
                      <Label htmlFor="electronic" className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-6 h-6 text-primary" />
                          <div>
                            <p className="font-medium">الدفع الإلكتروني</p>
                            <p className="text-sm text-muted-foreground">
                              قريباً
                            </p>
                          </div>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جاري إرسال الطلب...
                  </>
                ) : (
                  'تأكيد الطلب'
                )}
              </Button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:w-80">
            <Card className="sticky top-32">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">ملخص الطلب</h2>

                {/* Items */}
                <div className="space-y-3 mb-4 max-h-60 overflow-auto">
                  {items.map((item) => (
                    <div key={item.product._id} className="flex gap-3">
                      <img
                        src={item.product.images[0]?.url || '/placeholder-product.jpg'}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          الكمية: {item.quantity}
                        </p>
                        <p className="text-sm">
                          {(item.product.price * item.quantity).toLocaleString()} د.ع
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                {/* Totals */}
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

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>الإجمالي</span>
                    <span className="text-primary">
                      {getFinalTotal().toLocaleString()} د.ع
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

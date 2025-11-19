import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import orderService from '@/services/orderService';
import paymentService from '@/services/paymentService';
import { Loader2 } from 'lucide-react';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, clearCart, fetchCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    diaChiGiaoHang: '',
    ghiChu: '',
    phuongThucThanhToan: 'COD'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePaymentMethodChange = (value) => {
    setFormData(prev => ({
      ...prev,
      phuongThucThanhToan: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.diaChiGiaoHang.trim()) {
      toast.error('Vui lòng nhập địa chỉ giao hàng');
      return;
    }

    setLoading(true);

    try {
      // Tạo đơn hàng
      const orderResponse = await orderService.createOrder(formData);
      
      if (!orderResponse.success) {
        toast.error(orderResponse.message || 'Đặt hàng thất bại');
        setLoading(false);
        return;
      }

      const order = orderResponse.data;

      // Clear cart locally and refresh from server to stay in sync
      clearCart();
      try {
        await fetchCart();
      } catch (refreshError) {
        console.error('Failed to refresh cart after checkout:', refreshError);
      }

      if (formData.phuongThucThanhToan === 'ONLINE') {
        const orderId = order?.idHd ?? order?.IdHd;
        if (!orderId) {
          toast.error('Không tìm thấy mã đơn hàng để tạo thanh toán MoMo');
          setLoading(false);
          return;
        }

        toast.success('Tạo đơn hàng thành công, đang chuyển tới MoMo...');
        try {
          const paymentResponse = await paymentService.createMomoPayment(orderId);
          const payUrl = paymentResponse.data?.payUrl ?? paymentResponse.data?.PayUrl;
          if (!paymentResponse.success || !payUrl) {
            throw new Error(paymentResponse.message || paymentResponse.data?.message || 'Không nhận được đường dẫn thanh toán');
          }
          window.location.href = payUrl;
          return;
        } catch (paymentError) {
          console.error('MoMo payment error:', paymentError);
          toast.error(paymentError.response?.data?.message || paymentError.message || 'Không thể tạo thanh toán MoMo');
        } finally {
          setLoading(false);
        }
      } else {
        toast.success('Đặt hàng thành công!');
        setLoading(false);
        setTimeout(() => {
          navigate('/orders');
        }, 1500);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi đặt hàng');
      setLoading(false);
    }
  };

  const getImageUrl = (item) => {
    const themeFolderMap = {
      'Classic': 'Classic',
      'City': 'City',
      'Technic': 'Technic',
      'BrickHeadz': 'BrickHeadz',
      'Star Wars': 'StarWars',
    };
    const themeFolder = themeFolderMap[item.themeName];
    return themeFolder && item.productCode && item.productImage
      ? `/product_images/${themeFolder}/${item.productCode}/${item.productImage}`
      : "https://via.placeholder.com/150";
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto p-8 text-center">
        <h2 className="text-2xl font-semibold mb-4">Giỏ hàng trống</h2>
        <Button onClick={() => navigate('/products')}>Tiếp tục mua sắm</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Thanh toán</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form thông tin */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit}>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Thông tin giao hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="diaChiGiaoHang">Địa chỉ giao hàng *</Label>
                  <Input
                    id="diaChiGiaoHang"
                    name="diaChiGiaoHang"
                    value={formData.diaChiGiaoHang}
                    onChange={handleInputChange}
                    placeholder="Nhập địa chỉ đầy đủ"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="ghiChu">Ghi chú</Label>
                  <Input
                    id="ghiChu"
                    name="ghiChu"
                    value={formData.ghiChu}
                    onChange={handleInputChange}
                    placeholder="Ghi chú cho đơn hàng (tùy chọn)"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Phương thức thanh toán</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup 
                  value={formData.phuongThucThanhToan} 
                  onValueChange={handlePaymentMethodChange}
                >
                  <div className="flex items-center space-x-2 p-4 border rounded-lg mb-3">
                    <RadioGroupItem value="COD" id="cod" />
                    <Label htmlFor="cod" className="flex-1 cursor-pointer">
                      <div className="font-semibold">Thanh toán khi nhận hàng (COD)</div>
                      <div className="text-sm text-gray-500">Thanh toán bằng tiền mặt khi nhận hàng</div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border rounded-lg mb-3">
                    <RadioGroupItem value="ONLINE" id="momo" />
                    <Label htmlFor="momo" className="flex-1 cursor-pointer">
                      <div className="font-semibold">MoMo E-Wallet</div>
                      <div className="text-sm text-gray-500">
                        Thanh toán online an toàn, chuyển hướng sang cổng MoMo để quét QR hoặc xác nhận.
                      </div>
                    </Label>
                  </div>
                  {formData.phuongThucThanhToan === 'ONLINE' && (
                    <div className="p-4 border rounded-lg bg-primary/5 text-sm text-primary">
                      Sau khi nhấn "Đặt hàng" bạn sẽ được chuyển tới MoMo để hoàn tất thanh toán.
                    </div>
                  )}
                </RadioGroup>
              </CardContent>
            </Card>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                'Đặt hàng'
              )}
            </Button>
          </form>
        </div>

        {/* Tóm tắt đơn hàng */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Đơn hàng của bạn</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-4">
                {cart.items.map((item) => (
                  <div key={item.productId} className="flex gap-3">
                    <img 
                      src={getImageUrl(item)} 
                      alt={item.productName} 
                      className="w-16 h-16 object-contain rounded bg-white"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm line-clamp-2">{item.productName}</h4>
                      <p className="text-sm text-gray-500">x{item.quantity}</p>
                      <p className="text-sm font-semibold">{item.total.toLocaleString()} ₫</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Tạm tính</span>
                  <span>{cart.grandTotal.toLocaleString()} ₫</span>
                </div>
                <div className="flex justify-between">
                  <span>Phí vận chuyển</span>
                  <span>Miễn phí</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Tổng cộng</span>
                  <span className="text-primary">{cart.grandTotal.toLocaleString()} ₫</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;

import React from 'react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Trash2, Plus, Minus, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

const CartPage = () => {
  const { cart, loading, error, updateCartItem, removeFromCart } = useCart();

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity >= 1) {
      updateCartItem(productId, newQuantity);
    } else {
      handleRemoveItem(productId);
    }
  };

  const handleRemoveItem = (productId) => {
    removeFromCart(productId);
    toast.success('Đã xóa sản phẩm khỏi giỏ hàng.');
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
  }

  if (loading) {
    return <div className="container mx-auto p-8 text-center">Đang tải giỏ hàng...</div>;
  }

  if (error) {
    return <div className="container mx-auto p-8 text-center text-red-500">Lỗi: {error}</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto p-8 text-center">
        <ShoppingCart className="mx-auto h-24 w-24 text-gray-400" />
        <h2 className="mt-6 text-2xl font-semibold">Giỏ hàng của bạn đang trống</h2>
        <p className="mt-2 text-gray-500">Hãy bắt đầu mua sắm nào!</p>
        <Button asChild className="mt-6">
          <Link to="/products">Tiếp tục mua sắm</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Giỏ hàng của bạn</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex items-center justify-between p-4 border rounded-lg shadow-sm">
              <div className="flex items-center gap-4">
                <img src={getImageUrl(item)} alt={item.productName} className="w-24 h-24 object-contain rounded-md bg-white" />
                <div>
                  <h3 className="font-semibold text-lg">{item.productName}</h3>
                  <p className="text-gray-500">{item.price.toLocaleString()} ₫</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center border rounded-md">
                  {item.quantity > 1 ? (
                    <Button variant="ghost" size="icon" onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}>
                      <Minus className="h-4 w-4" />
                    </Button>
                  ) : (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Minus className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Xóa sản phẩm?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa "{item.productName}" khỏi giỏ hàng không?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Hủy</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleRemoveItem(item.productId)}>
                            Xóa khỏi giỏ
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                  <Input
                    type="number"
                    className="w-16 text-center border-l border-r rounded-none"
                    value={item.quantity}
                    onChange={(e) => handleUpdateQuantity(item.productId, parseInt(e.target.value) || 1)}
                  />
                  <Button variant="ghost" size="icon" onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <p className="font-semibold w-32 text-right">{item.total.toLocaleString()} ₫</p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="h-5 w-5 text-red-500" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Xóa sản phẩm?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Bạn có chắc chắn muốn xóa "{item.productName}" khỏi giỏ hàng không?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Hủy</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleRemoveItem(item.productId)}>
                        Xóa khỏi giỏ
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
        <div className="lg:col-span-1">
          <div className="p-6 border rounded-lg shadow-sm bg-gray-50">
            <h2 className="text-xl font-semibold mb-4">Tổng cộng</h2>
            <div className="flex justify-between mb-2">
              <span>Tạm tính</span>
              <span>{cart.grandTotal.toLocaleString()} ₫</span>
            </div>
            <div className="flex justify-between mb-4">
              <span>Phí vận chuyển</span>
              <span>Miễn phí</span>
            </div>
            <div className="border-t pt-4 flex justify-between font-bold text-lg">
              <span>Tổng tiền</span>
              <span>{cart.grandTotal.toLocaleString()} ₫</span>
            </div>
            <Button size="lg" className="w-full mt-6" asChild>
              <Link to="/checkout">Tiến hành thanh toán</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;

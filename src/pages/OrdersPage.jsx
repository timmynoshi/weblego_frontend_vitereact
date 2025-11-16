import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Package } from 'lucide-react';
import orderService from '@/services/orderService';
import { toast } from 'sonner';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await orderService.getMyOrders();
      if (response.success) {
        setOrders(response.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Không thể tải danh sách đơn hàng');
    } finally {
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
      : 'https://via.placeholder.com/150';
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'ChoXacNhan': { label: 'Chờ xác nhận', variant: 'secondary' },
      'DaXacNhan': { label: 'Đã xác nhận', variant: 'default' },
      'DangGiaoHang': { label: 'Đang giao hàng', variant: 'default' },
      'HoanTat': { label: 'Hoàn tất', variant: 'success' },
      'DaHuy': { label: 'Đã hủy', variant: 'destructive' }
    };
    
    const config = statusMap[status] || { label: status, variant: 'secondary' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getPaymentStatusBadge = (status) => {
    const statusMap = {
      'ChoXuLy': { label: 'Chờ xử lý', variant: 'secondary' },
      'ChoThanhToan': { label: 'Chờ thanh toán', variant: 'secondary' },
      'ThanhCong': { label: 'Đã thanh toán', variant: 'success' },
      'ThatBai': { label: 'Thất bại', variant: 'destructive' }
    };
    
    const config = statusMap[status] || { label: status, variant: 'secondary' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto p-8 text-center">
        <Package className="mx-auto h-24 w-24 text-gray-400 mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Chưa có đơn hàng nào</h2>
        <p className="text-gray-500">Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm!</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Đơn hàng của tôi</h1>
      
      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.idHd}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">Đơn hàng #{order.idHd}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">
                    Ngày đặt: {new Date(order.ngayDatHang).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <div className="text-right space-y-2">
                  {getStatusBadge(order.trangThaiDonHang)}
                  {order.thongTinThanhToan && (
                    <div>{getPaymentStatusBadge(order.thongTinThanhToan.trangThai)}</div>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.chiTietHoaDon?.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 py-2 border-b last:border-0">
                    <img
                      src={getImageUrl(item)}
                      alt={item.tenSp}
                      className="w-16 h-16 object-contain rounded bg-white"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{item.tenSp}</p>
                      <p className="text-sm text-gray-500">Số lượng: {item.soLuongSp}</p>
                    </div>
                    <p className="font-semibold">{item.thanhTien?.toLocaleString()} ₫</p>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Địa chỉ giao hàng:</span>
                  <span className="text-sm">{order.diaChiGiaoHang}</span>
                </div>
                {order.thongTinThanhToan && (
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Phương thức thanh toán:</span>
                    <span className="text-sm">{order.thongTinThanhToan.phuongThuc}</span>
                  </div>
                )}
                <div className="flex justify-between items-center font-bold text-lg mt-3">
                  <span>Tổng tiền:</span>
                  <span className="text-primary">{order.tongTien?.toLocaleString()} ₫</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default OrdersPage;

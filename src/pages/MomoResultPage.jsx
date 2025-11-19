import { useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';

const statusMap = {
  success: {
    title: 'Thanh toán thành công',
    description: 'Đơn hàng của bạn đã được xác nhận thanh toán. Cảm ơn bạn!',
    icon: CheckCircle2,
    iconClass: 'text-green-500'
  },
  failed: {
    title: 'Thanh toán thất bại',
    description: 'Có lỗi xảy ra với giao dịch MoMo. Bạn có thể thử lại hoặc chọn phương thức khác.',
    icon: XCircle,
    iconClass: 'text-red-500'
  }
};

const MomoResultPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const status = params.get('status') ?? 'failed';
  const message = params.get('message');
  const orderId = params.get('orderId');

  const uiState = useMemo(() => statusMap[status] ?? statusMap.failed, [status]);
  const Icon = uiState.icon;

  return (
    <div className="container mx-auto p-6">
      <Card className="max-w-xl mx-auto">
        <CardHeader className="text-center space-y-3">
          <Icon className={`h-12 w-12 mx-auto ${uiState.iconClass}`} />
          <CardTitle className="text-2xl">{uiState.title}</CardTitle>
          <p className="text-gray-500">
            {message ?? uiState.description}
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {orderId && (
            <div className="border rounded-lg p-4 bg-muted/40">
              <p className="text-sm text-gray-600">Mã đơn hàng</p>
              <p className="text-lg font-semibold">#{orderId}</p>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-3">
            <Button className="flex-1" onClick={() => navigate('/orders')}>
              Xem đơn hàng
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => navigate('/products')}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Tiếp tục mua sắm
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MomoResultPage;

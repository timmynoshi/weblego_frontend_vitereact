import React from "react";
import { Button } from "@/components/ui/button";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";

const headerClass = "px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground";
const cellClass = "px-4 py-4 align-top text-sm";

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const OrderTable = ({ orders = [], loading, onView, onUpdateStatus }) => {
  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        Đang tải danh sách đơn hàng...
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center text-muted-foreground">
        <p className="font-medium">Không tìm thấy đơn hàng nào.</p>
        <p className="text-sm">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[920px] text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className={headerClass}>Mã đơn</th>
            <th className={headerClass}>Khách hàng</th>
            <th className={headerClass}>Trạng thái</th>
            <th className={headerClass}>Thanh toán</th>
            <th className={headerClass}>Tổng tiền</th>
            <th className={headerClass}>Ngày tạo</th>
            <th className={headerClass}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t">
              <td className={cellClass}>
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">{order.code}</p>
                  <p className="text-xs text-muted-foreground">Vận chuyển: {order.shippingMethod}</p>
                </div>
              </td>
              <td className={cellClass}>
                <div className="space-y-1">
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                  <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                </div>
              </td>
              <td className={cellClass}>
                <div className="flex flex-col gap-2">
                  <OrderStatusBadge status={order.status} />
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => onUpdateStatus?.(order, "processing")}
                      disabled={order.status !== "pending"}
                    >
                      Duyệt
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => onUpdateStatus?.(order, "shipped")}
                      disabled={!(order.status === "processing")}
                    >
                      Giao hàng
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => onUpdateStatus?.(order, "completed")}
                      disabled={order.status !== "shipped"}
                    >
                      Hoàn tất
                    </Button>
                  </div>
                </div>
              </td>
              <td className={cellClass}>
                <PaymentStatusBadge status={order.paymentStatus} />
              </td>
              <td className={cellClass}>
                <p className="font-semibold text-foreground">{formatCurrency(order.total)}</p>
                <p className="text-xs text-muted-foreground">{order.items?.length ?? 0} sản phẩm</p>
              </td>
              <td className={cellClass}>
                <div className="space-y-1">
                  <p>{new Date(order.createdAt).toLocaleString("vi-VN")}</p>
                  <p className="text-xs text-muted-foreground">
                    Cập nhật: {new Date(order.updatedAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </td>
              <td className={`${cellClass} text-right`}>
                <Button variant="outline" size="sm" onClick={() => onView?.(order)}>
                  Xem chi tiết
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrderTable;

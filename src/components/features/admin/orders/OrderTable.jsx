import React from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("vi-VN");
};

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

  const renderActionButtons = (order) => {
    const actions = [
      { from: "pending", to: "processing", label: "Duyệt" },
      { from: "processing", to: "shipping", label: "Giao hàng" },
      { from: "shipping", to: "completed", label: "Hoàn tất" },
    ];

    return actions.map((action) => (
      <Button
        key={action.to}
        type="button"
        variant="outline"
        size="sm"
        className="h-7 px-2 text-xs"
        disabled={order.status !== action.from}
        onClick={() => onUpdateStatus?.(order, action.to)}
      >
        {action.label}
      </Button>
    ));
  };

  return (
    <div className="rounded-lg border">
      <Table
        className="min-w-[960px] text-sm"
        containerClassName="max-h-[65vh] overflow-auto"
      >
        <TableHeader className="sticky top-0 z-10 bg-muted/70 backdrop-blur">
          <TableRow>
            <TableHead className="uppercase tracking-wide">Mã đơn</TableHead>
            <TableHead className="uppercase tracking-wide">Khách hàng</TableHead>
            <TableHead className="uppercase tracking-wide">Trạng thái</TableHead>
            <TableHead className="uppercase tracking-wide">Thanh toán</TableHead>
            <TableHead className="uppercase tracking-wide">Tổng tiền</TableHead>
            <TableHead className="uppercase tracking-wide">Ngày tạo</TableHead>
            <TableHead className="uppercase tracking-wide text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">{order.code}</p>
                  <p className="text-xs text-muted-foreground">Tracking: {order.trackingCode ?? "—"}</p>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                  <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-2">
                  <OrderStatusBadge status={order.status} />
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">{renderActionButtons(order)}</div>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <p className="text-xs text-muted-foreground">Phương thức: {order.paymentMethod ?? "—"}</p>
                </div>
              </TableCell>
              <TableCell>
                <p className="font-semibold text-foreground">{formatCurrency(order.total)}</p>
              </TableCell>
              <TableCell>
                <div className="space-y-1 text-sm">
                  <p>{formatDate(order.createdAt)}</p>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm" onClick={() => onView?.(order)}>
                  Xem chi tiết
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default OrderTable;

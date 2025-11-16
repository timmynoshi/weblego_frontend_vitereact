import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const OrderDetailDialog = ({ open, order, onClose }) => {
  if (!order) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose?.()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Đơn hàng {order.code}</DialogTitle>
          <DialogDescription>
            Cập nhật lần cuối {new Date(order.updatedAt).toLocaleString("vi-VN")}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-3 rounded-lg border p-4 md:col-span-2">
            <div className="flex flex-wrap items-center gap-3">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
              <span className="text-sm text-muted-foreground">Vận chuyển: {order.shippingMethod}</span>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-semibold uppercase text-muted-foreground">Danh sách sản phẩm</h4>
              <ul className="divide-y text-sm">
                {order.items?.map((item) => (
                  <li key={`${item.sku}-${item.name}`} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">x{item.quantity}</p>
                      <p className="text-xs text-muted-foreground">{formatCurrency(item.price)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between pt-4 text-sm">
                <span className="font-semibold">Tổng cộng</span>
                <span className="text-lg font-semibold text-foreground">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-lg border p-4">
            <div>
              <h4 className="text-sm font-semibold uppercase text-muted-foreground">Khách hàng</h4>
              <p className="font-medium">{order.customerName}</p>
              <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
              <p className="text-sm text-muted-foreground">{order.customerPhone}</p>
            </div>
            <Separator />
            <div>
              <h4 className="text-sm font-semibold uppercase text-muted-foreground">Địa chỉ giao hàng</h4>
              <p className="text-sm">{order.address}</p>
            </div>
            <Separator />
            <div className="text-sm text-muted-foreground">
              <p>Ngày tạo: {new Date(order.createdAt).toLocaleString("vi-VN")}</p>
              <p>Cập nhật: {new Date(order.updatedAt).toLocaleString("vi-VN")}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailDialog;

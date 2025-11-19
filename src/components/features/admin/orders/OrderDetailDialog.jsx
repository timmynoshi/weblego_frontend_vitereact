import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";

const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Chờ xác nhận" },
  { value: "processing", label: "Đã xác nhận" },
  { value: "shipping", label: "Đang giao" },
  { value: "completed", label: "Hoàn tất" },
  { value: "cancelled", label: "Đã hủy" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "pending", label: "Chờ xử lý" },
  { value: "success", label: "Thành công" },
  { value: "failed", label: "Thất bại" },
  { value: "refunded", label: "Đã hoàn tiền" },
];

const PAYMENT_METHOD_OPTIONS = [
  { value: "COD", label: "COD" },
  { value: "ONLINE", label: "Online" },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const OrderDetailDialog = ({ open, order, loading, onClose, onUpdateStatus, onUpdatePayment }) => {
  const [statusForm, setStatusForm] = useState({ status: "pending", trackingCode: "" });
  const [paymentForm, setPaymentForm] = useState({ status: "pending", method: "COD", transactionCode: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!order) return;
    setStatusForm({
      status: order.status ?? "pending",
      trackingCode: order.trackingCode ?? "",
    });
    setPaymentForm({
      status: order.paymentDetail?.status ?? order.paymentStatus ?? "pending",
      method: order.paymentDetail?.methodRaw ?? order.paymentMethodRaw ?? "COD",
      transactionCode: order.paymentDetail?.transactionCode ?? "",
    });
  }, [order]);

  const items = order?.items ?? [];
  const itemsTotal = useMemo(() => items.reduce((sum, item) => sum + (item.total ?? 0), 0), [items]);

  if (!order) {
    return null;
  }

  const handleSubmitStatus = async () => {
    if (!onUpdateStatus) return;
    setSubmitting(true);
    try {
      await onUpdateStatus(order, statusForm.status, statusForm.trackingCode);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitPayment = async () => {
    if (!onUpdatePayment) return;
    setSubmitting(true);
    try {
      await onUpdatePayment(order.id, paymentForm.status, {
        paymentMethod: paymentForm.method,
        transactionCode: paymentForm.transactionCode || undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose?.()}>
      <DialogContent className="w-[95vw] max-w-6xl" style={{ maxWidth: "1200px" }}>
        <DialogHeader>
          <DialogTitle>Đơn hàng {order.code}</DialogTitle>
          <DialogDescription>
            Cập nhật lần cuối {order.updatedAt ? new Date(order.updatedAt).toLocaleString("vi-VN") : "—"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="space-y-4 rounded-lg border p-4 md:col-span-2">
            <div className="flex flex-wrap items-center gap-3">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
              <span className="text-sm text-muted-foreground">Tracking: {order.trackingCode ?? "—"}</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-lg border p-3">
                <p className="text-sm font-semibold uppercase text-muted-foreground">Trạng thái đơn</p>
                <div className="space-y-2 text-sm">
                  <Label>Trạng thái</Label>
                  <Select value={statusForm.status} onValueChange={(value) => setStatusForm((prev) => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn trạng thái" />
                    </SelectTrigger>
                    <SelectContent>
                      {ORDER_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 text-sm">
                  <Label>Mã vận đơn</Label>
                  <Input
                    placeholder="Nhập mã vận đơn"
                    value={statusForm.trackingCode}
                    onChange={(event) => setStatusForm((prev) => ({ ...prev, trackingCode: event.target.value }))}
                  />
                </div>
                <Button size="sm" onClick={handleSubmitStatus} disabled={submitting || loading}>
                  Lưu trạng thái
                </Button>
              </div>

              <div className="space-y-2 rounded-lg border p-3">
                <p className="text-sm font-semibold uppercase text-muted-foreground">Thanh toán</p>
                <div className="space-y-2 text-sm">
                  <Label>Trạng thái</Label>
                  <Select value={paymentForm.status} onValueChange={(value) => setPaymentForm((prev) => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn trạng thái" />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 text-sm">
                  <Label>Phương thức</Label>
                  <Select value={paymentForm.method} onValueChange={(value) => setPaymentForm((prev) => ({ ...prev, method: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn phương thức" />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_METHOD_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 text-sm">
                  <Label>Mã giao dịch</Label>
                  <Input
                    placeholder="Nhập mã giao dịch"
                    value={paymentForm.transactionCode}
                    onChange={(event) => setPaymentForm((prev) => ({ ...prev, transactionCode: event.target.value }))}
                  />
                </div>
                <Button size="sm" variant="outline" onClick={handleSubmitPayment} disabled={submitting || loading}>
                  Cập nhật thanh toán
                </Button>
              </div>
            </div>

            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/2">Sản phẩm</TableHead>
                    <TableHead className="w-1/4 text-right">Số lượng</TableHead>
                    <TableHead className="w-1/4 text-right">Thành tiền</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items?.map((item) => (
                    <TableRow key={`${item.productId}-${item.sku}`}>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">x{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.total ?? item.price)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
                <span className="font-semibold">Tổng cộng</span>
                <span className="text-lg font-semibold text-foreground">{formatCurrency(itemsTotal)}</span>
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
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Ngày tạo: {order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN") : "—"}</p>
              <p>Tổng tiền: {formatCurrency(order.total)}</p>
              {order.paymentDetail?.paidAt && <p>Thanh toán: {new Date(order.paymentDetail.paidAt).toLocaleString("vi-VN")}</p>}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailDialog;

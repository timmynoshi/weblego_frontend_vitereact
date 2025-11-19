import React from "react";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG = {
  pending: { label: "Chờ xác nhận", variant: "secondary" },
  processing: { label: "Đã xác nhận", variant: "default" },
  shipping: { label: "Đang giao", variant: "outline" },
  completed: { label: "Hoàn tất", variant: "success" },
  cancelled: { label: "Đã hủy", variant: "destructive" },
};

const OrderStatusBadge = ({ status = "pending" }) => {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
};

export default OrderStatusBadge;

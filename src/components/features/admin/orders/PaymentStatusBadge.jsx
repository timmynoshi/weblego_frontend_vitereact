import React from "react";
import { Badge } from "@/components/ui/badge";

const PAYMENT_CONFIG = {
  pending: { label: "Chờ xử lý", variant: "secondary" },
  success: { label: "Đã thanh toán", variant: "success" },
  failed: { label: "Thanh toán thất bại", variant: "destructive" },
  refunded: { label: "Đã hoàn tiền", variant: "outline" },
};

const PaymentStatusBadge = ({ status = "pending" }) => {
  const config = PAYMENT_CONFIG[status] ?? PAYMENT_CONFIG.pending;

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
};

export default PaymentStatusBadge;

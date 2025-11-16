import React from "react";
import { Badge } from "@/components/ui/badge";

const PAYMENT_CONFIG = {
  paid: { label: "Đã thanh toán", variant: "success" },
  cod: { label: "Thu hộ (COD)", variant: "secondary" },
  refunded: { label: "Hoàn tiền", variant: "outline" },
};

const PaymentStatusBadge = ({ status = "paid" }) => {
  const config = PAYMENT_CONFIG[status] ?? PAYMENT_CONFIG.paid;

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
};

export default PaymentStatusBadge;

import React from "react";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG = {
  available: {
    label: "Còn hàng",
    variant: "success",
  },
  low_stock: {
    label: "Sắp hết",
    variant: "secondary",
  },
  out_of_stock: {
    label: "Hết hàng",
    variant: "destructive",
  },
  discontinued: {
    label: "Ngừng bán",
    variant: "outline",
  },
};

const ProductStatusBadge = ({ status = "available" }) => {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.available;

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
};

export default ProductStatusBadge;

import React from "react";
import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG = {
  active: {
    label: "Hoạt động",
    variant: "success",
  },
  inactive: {
    label: "Bị khóa",
    variant: "destructive",
  },
};

const UserStatusBadge = ({ status = "inactive" }) => {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.inactive;

  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
};

export default UserStatusBadge;

import React from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const STATUS_OPTIONS = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "processing", label: "Đã xác nhận" },
  { value: "shipping", label: "Đang giao" },
  { value: "completed", label: "Hoàn tất" },
  { value: "cancelled", label: "Đã hủy" },
];

const PAYMENT_OPTIONS = [
  { value: "all", label: "Mọi trạng thái thanh toán" },
  { value: "pending", label: "Chờ xử lý" },
  { value: "success", label: "Thành công" },
  { value: "failed", label: "Thất bại" },
  { value: "refunded", label: "Đã hoàn tiền" },
];

const defaultFilters = {
  search: "",
  status: "all",
  paymentStatus: "all",
};

const OrderFilters = ({ filters = defaultFilters, onChange, onReset }) => {
  const handleFieldChange = (field, value) => {
    onChange?.({
      ...filters,
      [field]: value,
    });
  };

  return (
    <div className="flex flex-wrap gap-3">
      <div className="flex-1 min-w-[220px]">
        <Input
          placeholder="Tìm mã đơn, khách hàng, email"
          value={filters.search ?? ""}
          onChange={(event) => handleFieldChange("search", event.target.value)}
        />
      </div>
      <Select
        value={filters.status ?? "all"}
        onValueChange={(value) => handleFieldChange("status", value)}
      >
        <SelectTrigger className="min-w-[180px]">
          <SelectValue placeholder="Trạng thái" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.paymentStatus ?? "all"}
        onValueChange={(value) => handleFieldChange("paymentStatus", value)}
      >
        <SelectTrigger className="min-w-[180px]">
          <SelectValue placeholder="Thanh toán" />
        </SelectTrigger>
        <SelectContent>
          {PAYMENT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button variant="ghost" type="button" onClick={() => onReset?.()}>
        Đặt lại
      </Button>
    </div>
  );
};

export default OrderFilters;

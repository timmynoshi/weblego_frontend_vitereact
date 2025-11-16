import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_OPTIONS = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "available", label: "Còn hàng" },
  { value: "low_stock", label: "Sắp hết" },
  { value: "out_of_stock", label: "Hết hàng" },
  { value: "discontinued", label: "Ngừng bán" },
];

const defaultFilters = {
  search: "",
  status: "all",
  category: "all",
};

const ProductFilters = ({ filters = defaultFilters, onChange, onReset, themes = [] }) => {
  const categoryOptions = [{ value: "all", label: "Tất cả chủ đề" }, ...themes.map((theme) => ({
    value: String(theme.id),
    label: theme.name,
  }))];

  const handleFieldChange = (field, value) => {
    onChange({
      ...filters,
      [field]: value,
    });
  };

  return (
    <div className="flex flex-wrap gap-3">
      <div className="flex-1 min-w-[200px]">
        <Input
          placeholder="Tìm theo tên hoặc SKU"
          value={filters.search ?? ""}
          onChange={(event) => handleFieldChange("search", event.target.value)}
        />
      </div>
      <Select
        value={filters.category ?? "all"}
        onValueChange={(value) => handleFieldChange("category", value)}
      >
        <SelectTrigger className="min-w-[180px]">
          <SelectValue placeholder="Chủ đề" />
        </SelectTrigger>
        <SelectContent>
          {categoryOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={filters.status ?? "all"}
        onValueChange={(value) => handleFieldChange("status", value)}
      >
        <SelectTrigger className="min-w-[160px]">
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
      <Button variant="ghost" type="button" onClick={() => onReset?.()}>
        Đặt lại
      </Button>
    </div>
  );
};

export default ProductFilters;

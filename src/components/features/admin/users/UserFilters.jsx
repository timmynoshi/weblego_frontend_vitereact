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

const ROLE_OPTIONS = [
  { value: "all", label: "Tất cả vai trò" },
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Nhân viên" },
  { value: "customer", label: "Khách hàng" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "active", label: "Hoạt động" },
  { value: "inactive", label: "Bị khóa" },
];

const defaultFilters = {
  search: "",
  role: "all",
  status: "all",
};

const UserFilters = ({ filters = defaultFilters, onChange, onReset }) => {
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
          placeholder="Tìm theo họ tên, email hoặc username"
          value={filters.search ?? ""}
          onChange={(event) => handleFieldChange("search", event.target.value)}
        />
      </div>
      <Select
        value={filters.role ?? "all"}
        onValueChange={(value) => handleFieldChange("role", value)}
      >
        <SelectTrigger className="min-w-[160px]">
          <SelectValue placeholder="Vai trò" />
        </SelectTrigger>
        <SelectContent>
          {ROLE_OPTIONS.map((role) => (
            <SelectItem key={role.value} value={role.value}>
              {role.label}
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
          {STATUS_OPTIONS.map((status) => (
            <SelectItem key={status.value} value={status.value}>
              {status.label}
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

export default UserFilters;

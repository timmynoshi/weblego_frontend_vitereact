import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import locationService from "@/services/locationService";
import { toast } from "sonner";

const formatDateForInput = (value) => {
  if (!value) return "";
  if (typeof value === "string") {
    return value.length > 10 ? value.slice(0, 10) : value;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "staff", label: "Nhân viên" },
  { value: "customer", label: "Khách hàng" },
];

const EMPTY_FORM = {
  fullName: "",
  email: "",
  username: "",
  password: "",
  role: "customer",
  status: "active",
  phone: "",
  dateOfBirth: "",
  streetAddress: "",
  provinceId: "",
  wardId: "",
};

const UserForm = ({ open, mode = "create", initialData, onClose, onSubmit }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const safeInitial = initialData ? { ...EMPTY_FORM, ...initialData } : EMPTY_FORM;
    setFormData({
      ...safeInitial,
      dateOfBirth: formatDateForInput(safeInitial.dateOfBirth),
      streetAddress: safeInitial.streetAddress || safeInitial.addressLine || "",
      provinceId: safeInitial.provinceId || "",
      wardId: safeInitial.wardId || "",
      password: "",
    });
  }, [initialData, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;
    const loadProvinces = async () => {
      try {
        const data = await locationService.getProvinces();
        if (active) {
          setProvinces(data);
        }
      } catch (error) {
        console.error("Failed to load provinces", error);
        toast.error("Không thể tải Tỉnh/TP.");
      }
    };

    loadProvinces();

    return () => {
      active = false;
    };
  }, [open]);

  const provinceId = formData.provinceId;
  useEffect(() => {
    if (!open || !provinceId) {
      setWards([]);
      return;
    }

    let active = true;
    const loadWards = async () => {
      try {
        const data = await locationService.getWardsByProvinceId(provinceId);
        if (active) {
          setWards(data);
        }
      } catch (error) {
        console.error("Failed to load wards", error);
        toast.error("Không thể tải danh sách phường/xã.");
      }
    };

    loadWards();

    return () => {
      active = false;
    };
  }, [open, provinceId]);

  const dialogTitle = useMemo(
    () => (mode === "create" ? "Thêm người dùng" : "Chỉnh sửa người dùng"),
    [mode],
  );

  const handleChange = (field, value) => {
    if (field === "provinceId") {
      setFormData((prev) => ({
        ...prev,
        provinceId: value,
        wardId: "",
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit?.(formData);
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose?.()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>
              Nhập đầy đủ thông tin người dùng theo schema NguoiDung + TaiKhoan.
            </DialogDescription>
          </DialogHeader>

          {mode === "edit" && (
            <div className="space-y-2 rounded-lg border p-3">
              <p className="text-sm font-semibold">Thông tin tài khoản</p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-40">Trường</TableHead>
                    <TableHead>Giá trị</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Username</TableCell>
                    <TableCell>{formData.username}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Loại tài khoản</TableCell>
                    <TableCell className="uppercase text-muted-foreground">
                      {initialData?.accountType ?? "—"}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Vai trò</TableCell>
                    <TableCell className="capitalize">{formData.role}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Trạng thái</TableCell>
                    <TableCell>{formData.status === "active" ? "Hoạt động" : "Bị khóa"}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Họ tên</Label>
              <Input
                value={formData.fullName}
                onChange={(event) => handleChange("fullName", event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(event) => handleChange("email", event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input
                value={formData.username}
                onChange={(event) =>
                  mode === "create" ? handleChange("username", event.target.value) : undefined
                }
                disabled={mode !== "create"}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Số điện thoại</Label>
              <Input
                value={formData.phone}
                onChange={(event) => handleChange("phone", event.target.value)}
              />
            </div>
            {mode === "create" && (
              <div className="space-y-2">
                <Label>Mật khẩu</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(event) => handleChange("password", event.target.value)}
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Ngày sinh</Label>
              <Input
                type="date"
                value={formData.dateOfBirth ?? ""}
                onChange={(event) => handleChange("dateOfBirth", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Địa chỉ (Số nhà, đường)</Label>
              <Input
                value={formData.streetAddress}
                onChange={(event) => handleChange("streetAddress", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Tỉnh/Thành phố</Label>
              <Select
                value={formData.provinceId}
                onValueChange={(value) => handleChange("provinceId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn Tỉnh/Thành phố" />
                </SelectTrigger>
                <SelectContent>
                  {provinces.map((province) => (
                    <SelectItem key={province.idTinhTp} value={province.idTinhTp}>
                      {province.tenTinhTp}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Phường/Xã</Label>
              <Select
                value={formData.wardId}
                onValueChange={(value) => handleChange("wardId", value)}
                disabled={!formData.provinceId || wards.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn Phường/Xã" />
                </SelectTrigger>
                <SelectContent>
                  {wards.map((ward) => (
                    <SelectItem key={ward.idPhuongXa} value={ward.idPhuongXa}>
                      {ward.tenPhuongXa}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Vai trò</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => handleChange("role", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between rounded-lg border px-3 py-2">
              <div>
                <Label className="text-sm font-medium">Trạng thái</Label>
                <p className="text-xs text-muted-foreground">
                  Bật/tắt để khóa hay mở tài khoản.
                </p>
              </div>
              <Switch
                checked={formData.status === "active"}
                onCheckedChange={(checked) =>
                  handleChange("status", checked ? "active" : "inactive")
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UserForm;

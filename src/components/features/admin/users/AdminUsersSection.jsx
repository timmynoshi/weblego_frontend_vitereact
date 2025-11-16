import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import UserFilters from "./UserFilters";
import UserTable from "./UserTable";
import UserForm from "./UserForm";
import {
  listUsers,
  createUser,
  updateUser,
  toggleUserStatus,
} from "@/services/adminUserService";

const initialFilters = {
  search: "",
  role: "all",
  status: "all",
};

const AdminUsersSection = () => {
  const [filters, setFilters] = useState(initialFilters);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [selectedUser, setSelectedUser] = useState(null);

  const normalizedFilters = useMemo(
    () => ({
      search: filters.search?.trim() || undefined,
      role: filters.role !== "all" ? filters.role : undefined,
      status: filters.status !== "all" ? filters.status : undefined,
    }),
    [filters],
  );

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listUsers(normalizedFilters);
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users", err);
      setError("Không thể tải danh sách người dùng. Hãy thử lại sau.");
    } finally {
      setLoading(false);
    }
  }, [normalizedFilters]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleOpenCreate = () => {
    setFormMode("create");
    setSelectedUser(null);
    setFormOpen(true);
  };

  const handleEditUser = (user) => {
    setFormMode("edit");
    setSelectedUser(user);
    setFormOpen(true);
  };

  const handleChangeFilters = (nextFilters) => {
    setFilters(nextFilters);
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const handleSubmitForm = async (formValues) => {
    try {
      if (formMode === "create") {
        await createUser(formValues);
        toast.success(`Đã tạo người dùng ${formValues.fullName}`);
      } else if (selectedUser) {
        const payload = {
          fullName: formValues.fullName,
          email: formValues.email,
          dateOfBirth: formValues.dateOfBirth || null,
          phoneNumber: formValues.phone,
          address: formValues.streetAddress,
          wardCode: formValues.wardId,
          role: formValues.role,
        };
        await updateUser(selectedUser.id, payload);
        toast.success(`Đã cập nhật người dùng ${formValues.fullName}`);
      }
      await fetchUsers();
    } catch (err) {
      console.error("Failed to save user", err);
      toast.error("Không thể lưu người dùng. Vui lòng thử lại.");
      throw err;
    }
  };

  const handleToggleStatus = async (user, nextStatus) => {
    try {
      await toggleUserStatus(user.id, nextStatus);
      toast.success(`${user.fullName}: trạng thái -> ${nextStatus === "active" ? "Hoạt động" : "Bị khóa"}`);
      await fetchUsers();
    } catch (err) {
      console.error("Failed to toggle user status", err);
      toast.error("Không thể cập nhật trạng thái. Thử lại sau.");
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <CardTitle>Quản lý người dùng</CardTitle>
          <p className="text-sm text-muted-foreground">
            Dữ liệu lấy theo schema NguoiDung + TaiKhoan. Bộ lọc áp dụng tức thời.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Làm mới
          </Button>
          <Button size="sm" onClick={handleOpenCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Thêm người dùng
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <UserFilters filters={filters} onChange={handleChangeFilters} onReset={handleResetFilters} />

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <UserTable
          users={users}
          loading={loading}
          onEdit={handleEditUser}
          onToggleStatus={handleToggleStatus}
        />
      </CardContent>

      <UserForm
        open={formOpen}
        mode={formMode}
        initialData={selectedUser}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitForm}
      />
    </Card>
  );
};

export default AdminUsersSection;

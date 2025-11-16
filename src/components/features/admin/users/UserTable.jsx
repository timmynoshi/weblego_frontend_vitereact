import React from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import UserStatusBadge from "./UserStatusBadge";

const tableHeaderClasses = "px-4 py-3 text-left text-sm font-semibold text-muted-foreground";
const tableCellClasses = "px-4 py-3 align-top text-sm";

const UserTable = ({ users = [], loading, onEdit, onToggleStatus }) => {
  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        Đang tải danh sách người dùng...
      </div>
    );
  }

  if (!users.length) {
    return (
      <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center text-muted-foreground">
        <p className="font-medium">Chưa có người dùng nào khớp bộ lọc.</p>
        <p className="text-sm">Hãy thử thay đổi điều kiện tìm kiếm.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-muted/40">
          <tr>
            <th className={tableHeaderClasses}>Người dùng</th>
            <th className={tableHeaderClasses}>Vai trò</th>
            <th className={tableHeaderClasses}>Loại TK</th>
            <th className={tableHeaderClasses}>Trạng thái</th>
            <th className={tableHeaderClasses}>Ngày tạo</th>
            <th className={tableHeaderClasses}>Lần đăng nhập cuối</th>
            <th className={tableHeaderClasses}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t">
              <td className={tableCellClasses}>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">{user.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {user.email} • {user.username}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user.phone} • {user.addressLine}
                  </p>
                </div>
              </td>
              <td className={tableCellClasses}>
                <span className="capitalize">{user.role}</span>
              </td>
              <td className={tableCellClasses}>
                <span className="uppercase text-muted-foreground">{user.accountType}</span>
              </td>
              <td className={tableCellClasses}>
                <div className="flex items-center gap-3">
                  <UserStatusBadge status={user.status} />
                  <Switch
                    checked={user.status === "active"}
                    onCheckedChange={(checked) =>
                      onToggleStatus?.(user, checked ? "active" : "inactive")
                    }
                    aria-label="Thay đổi trạng thái"
                  />
                </div>
              </td>
              <td className={tableCellClasses}>
                {new Date(user.createdAt).toLocaleDateString("vi-VN")}
              </td>
              <td className={tableCellClasses}>
                {user.lastLogin
                  ? new Date(user.lastLogin).toLocaleString("vi-VN")
                  : "—"}
              </td>
              <td className={`${tableCellClasses} text-right`}>
                <Button variant="outline" size="sm" onClick={() => onEdit?.(user)}>
                  Chỉnh sửa
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;

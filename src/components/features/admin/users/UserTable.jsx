import React from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import UserStatusBadge from "./UserStatusBadge";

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
    <div className="rounded-lg border">
      <Table
        className="min-w-[720px] text-sm"
        containerClassName="max-h-[65vh] overflow-auto"
      >
        <TableHeader className="sticky top-0 z-10 bg-muted/70 backdrop-blur">
            <TableRow>
              <TableHead className="font-semibold uppercase tracking-wide text-muted-foreground">Người dùng</TableHead>
              <TableHead className="font-semibold uppercase tracking-wide text-muted-foreground">Vai trò</TableHead>
              <TableHead className="font-semibold uppercase tracking-wide text-muted-foreground">Loại TK</TableHead>
              <TableHead className="font-semibold uppercase tracking-wide text-muted-foreground text-center">Trạng thái</TableHead>
              <TableHead className="font-semibold uppercase tracking-wide text-muted-foreground">Ngày tạo</TableHead>
              <TableHead className="font-semibold uppercase tracking-wide text-muted-foreground">Lần đăng nhập cuối</TableHead>
              <TableHead className="font-semibold uppercase tracking-wide text-muted-foreground text-right">Hành động</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
                <TableCell>
                  <div className="space-y-1">
                    <p className="font-medium text-foreground">{user.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.email} • {user.username}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.phone} • {user.addressLine}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="capitalize">{user.role}</span>
                </TableCell>
                <TableCell>
                  <span className="uppercase text-muted-foreground">{user.accountType}</span>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-3">
                    <UserStatusBadge status={user.status} />
                    <Switch
                      checked={user.status === "active"}
                      onCheckedChange={(checked) =>
                        onToggleStatus?.(user, checked ? "active" : "inactive")
                      }
                      aria-label="Thay đổi trạng thái"
                    />
                  </div>
                </TableCell>
                <TableCell>{new Date(user.createdAt).toLocaleDateString("vi-VN")}</TableCell>
                <TableCell>
                  {user.lastLogin ? new Date(user.lastLogin).toLocaleString("vi-VN") : "—" }
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => onEdit?.(user)}>
                    Chỉnh sửa
                  </Button>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default UserTable;

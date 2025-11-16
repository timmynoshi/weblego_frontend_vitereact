import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import OrderFilters from "./OrderFilters";
import OrderTable from "./OrderTable";
import OrderDetailDialog from "./OrderDetailDialog";
import { listOrders, updateOrderStatus } from "@/services/adminOrderService";

const initialFilters = {
  search: "",
  status: "all",
  paymentStatus: "all",
};

const AdminOrdersSection = () => {
  const [filters, setFilters] = useState(initialFilters);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [detailOrder, setDetailOrder] = useState(null);

  const normalizedFilters = useMemo(
    () => ({
      search: filters.search?.trim() || undefined,
      status: filters.status !== "all" ? filters.status : undefined,
      paymentStatus: filters.paymentStatus !== "all" ? filters.paymentStatus : undefined,
    }),
    [filters],
  );

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listOrders(normalizedFilters);
      setOrders(data);
    } catch (err) {
      console.error("Failed to load orders", err);
      setError("Không thể tải danh sách đơn hàng.");
    } finally {
      setLoading(false);
    }
  }, [normalizedFilters]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleChangeFilters = (nextFilters) => setFilters(nextFilters);
  const handleResetFilters = () => setFilters(initialFilters);

  const handleUpdateStatus = async (order, nextStatus) => {
    try {
      await updateOrderStatus(order.id, nextStatus);
      toast.success(`${order.code}: ${nextStatus}`);
      await fetchOrders();
    } catch (err) {
      console.error("Failed to update order status", err);
      toast.error("Không thể cập nhật trạng thái đơn hàng.");
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <CardTitle>Quản lý đơn hàng</CardTitle>
          <p className="text-sm text-muted-foreground">
            Layout mock dựa theo bảng HoaDon + ChiTietHoaDon. Sẽ nối API thực sau.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchOrders} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Làm mới
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <OrderFilters filters={filters} onChange={handleChangeFilters} onReset={handleResetFilters} />

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <OrderTable
          orders={orders}
          loading={loading}
          onView={setDetailOrder}
          onUpdateStatus={handleUpdateStatus}
        />
      </CardContent>

      <OrderDetailDialog open={!!detailOrder} order={detailOrder} onClose={() => setDetailOrder(null)} />
    </Card>
  );
};

export default AdminOrdersSection;

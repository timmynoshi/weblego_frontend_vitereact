import React from "react";
import { useAuth } from "@/context/AuthContext";
import DashboardHighlights from "@/components/features/admin/DashboardHighlights";
import DashboardRevenueCharts from "@/components/features/admin/DashboardRevenueCharts";
import DashboardInsights from "@/components/features/admin/DashboardInsights";
import AdminUsersSection from "@/components/features/admin/users/AdminUsersSection";
import AdminProductsSection from "@/components/features/admin/products/AdminProductsSection";
import AdminOrdersSection from "@/components/features/admin/orders/AdminOrdersSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  dashboardStats,
  revenueData,
  topProducts,
  popularCategories,
  topCustomers,
} from "@/data/adminDashboard";

const AdminDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Bảng điều khiển</h1>
        <p className="text-muted-foreground">
          Xin chào{user?.fullName ? `, ${user.fullName}` : ""}! Hãy theo dõi hoạt động cửa hàng tại đây.
        </p>
      </header>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="h-11 gap-2 rounded-xl px-2 py-1.5">
          <TabsTrigger value="overview" className="text-base px-4 py-2">
            Tổng quan
          </TabsTrigger>
          <TabsTrigger value="users" className="text-base px-4 py-2">
            Người dùng
          </TabsTrigger>
          <TabsTrigger value="products" className="text-base px-4 py-2">
            Sản phẩm
          </TabsTrigger>
          <TabsTrigger value="orders" className="text-base px-4 py-2">
            Đơn hàng
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <DashboardHighlights stats={dashboardStats} />
          <DashboardRevenueCharts data={revenueData} />
          <DashboardInsights
            className="lg:grid-cols-3"
            sections={[
              {
                title: "Top sản phẩm",
                description: "Best-sellers 30 ngày gần nhất",
                items: topProducts,
              },
              {
                title: "Danh mục phổ biến",
                description: "Tỉ trọng doanh thu theo category",
                items: popularCategories,
              },
              {
                title: "Khách hàng VIP",
                description: "Top khách hàng theo giá trị đơn",
                items: topCustomers,
              },
            ]}
          />
        </TabsContent>

        <TabsContent value="users">
          <AdminUsersSection />
        </TabsContent>

        <TabsContent value="products">
          <AdminProductsSection />
        </TabsContent>

        <TabsContent value="orders">
          <AdminOrdersSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}
;

export default AdminDashboard;

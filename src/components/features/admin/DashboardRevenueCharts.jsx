import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const PERIODS = [
  { key: "daily", label: "Theo ngày" },
  { key: "monthly", label: "Theo tháng" },
  { key: "yearly", label: "Theo năm" },
];

const formatCurrency = (value) =>
  value.toLocaleString("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

const DashboardRevenueCharts = ({ data = {} }) => {
  const [activePeriod, setActivePeriod] = useState("daily");
  const chartData = data[activePeriod] ?? [];

  const summary = useMemo(() => {
    if (!chartData.length) return null;
    const totalRevenue = chartData.reduce((sum, item) => sum + (item.revenue || 0), 0);
    const averageOrders = chartData.reduce((sum, item) => sum + (item.orders || 0), 0) / chartData.length;

    return {
      totalRevenue: formatCurrency(totalRevenue),
      averageOrders: `${Math.round(averageOrders)} đơn / kỳ`,
    };
  }, [chartData]);

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex sm:items-center sm:justify-between">
        <div>
          <CardTitle>Revenue & Orders</CardTitle>
          <p className="text-sm text-muted-foreground">
            Theo dõi doanh thu và số đơn qua các giai đoạn thời gian.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((period) => (
            <Button
              key={period.key}
              type="button"
              size="sm"
              variant={activePeriod === period.key ? "default" : "outline"}
              onClick={() => setActivePeriod(period.key)}
            >
              {period.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-[320px] w-full">
          {chartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground) / 0.2)" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${Math.round(value / 1_000_000)}tr`}
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  formatter={(value) => formatCurrency(value)}
                  labelClassName="font-semibold"
                  contentStyle={{ borderRadius: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#revenueGradient)"
                  name="Doanh thu"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                Chưa có dữ liệu cho giai đoạn này.
              </p>
            </div>
          )}
        </div>
        {summary && (
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>
              Tổng doanh thu: <span className="font-semibold text-foreground">{summary.totalRevenue}</span>
            </span>
            <span>
              Số đơn trung bình: <span className="font-semibold text-foreground">{summary.averageOrders}</span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DashboardRevenueCharts;

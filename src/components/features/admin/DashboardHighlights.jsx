import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatValue(value) {
  if (typeof value === "number") {
    return value.toLocaleString("vi-VN");
  }
  return value;
}

const DashboardHighlights = ({ stats = [] }) => {
  if (!stats.length) {
    return null;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="bg-muted/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tracking-tight">
              {formatValue(stat.value)}
            </p>
            {stat.changeText && (
              <p
                className={`text-sm font-medium ${
                  stat.trend === "down" ? "text-destructive" : "text-emerald-600"
                }`}
              >
                {stat.changeText}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DashboardHighlights;

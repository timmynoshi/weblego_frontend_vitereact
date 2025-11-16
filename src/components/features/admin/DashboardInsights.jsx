import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const DashboardInsights = ({ sections = [], className }) => {
  if (!sections.length) {
    return null;
  }

  return (
    <div className={cn("grid gap-4", className)}>
      {sections.map((section) => (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle>{section.title}</CardTitle>
            {section.description && (
              <p className="text-sm text-muted-foreground">{section.description}</p>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {section.items.map((item) => (
              <div key={item.name} className="flex items-start justify-between">
                <div>
                  <p className="font-medium leading-tight">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.detail}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">{item.metric}</p>
                  <p className="text-xs text-muted-foreground">{item.subMetric}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default DashboardInsights;

import React from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import ProductStatusBadge from "./ProductStatusBadge";

const tableHeaderClasses = "px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground";
const tableCellClasses = "px-4 py-4 align-top text-sm";

const formatPrice = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const ProductTable = ({ products = [], loading, onEdit, onToggleStatus, onToggleFeatured }) => {
  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        Đang tải danh sách sản phẩm...
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center text-muted-foreground">
        <p className="font-medium">Chưa có sản phẩm nào khớp bộ lọc.</p>
        <p className="text-sm">Hãy thử thay đổi điều kiện tìm kiếm.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[860px] text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className={tableHeaderClasses}>Sản phẩm</th>
            <th className={tableHeaderClasses}>Chủ đề</th>
            <th className={tableHeaderClasses}>Giá</th>
            <th className={tableHeaderClasses}>SL tồn</th>
            <th className={tableHeaderClasses}>Trạng thái</th>
            <th className={tableHeaderClasses}>Danh mục nổi bật</th>
            <th className={tableHeaderClasses}>Cập nhật</th>
            <th className={tableHeaderClasses}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-t">
              <td className={tableCellClasses}>
                <div className="flex gap-3">
                  <div className="h-16 w-16 overflow-hidden rounded-md bg-muted">
                    {product.thumb ? (
                      <img
                        src={product.thumb}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                        No img
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-foreground">{product.name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.bricks?.toLocaleString("vi-VN")} mảnh • Độ tuổi {product.age}+
                    </p>
                  </div>
                </div>
              </td>
              <td className={tableCellClasses}>{product.category}</td>
              <td className={tableCellClasses}>{formatPrice(product.price)}</td>
              <td className={tableCellClasses}>
                <div>
                  <p className="font-medium">{product.stock} bộ</p>
                  <p className="text-xs text-muted-foreground">Kho chính</p>
                </div>
              </td>
              <td className={tableCellClasses}>
                <div className="flex items-center gap-3">
                  <ProductStatusBadge status={product.status} />
                  <Switch
                    checked={product.status !== "out_of_stock" && product.status !== "discontinued"}
                    onCheckedChange={(checked) =>
                      onToggleStatus?.(
                        product,
                        checked ? "available" : product.status === "discontinued" ? "discontinued" : "out_of_stock",
                      )
                    }
                    aria-label="Bật/tắt trạng thái"
                  />
                </div>
              </td>
              <td className={tableCellClasses}>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={product.featured}
                    onCheckedChange={(checked) => onToggleFeatured?.(product, checked)}
                    aria-label="Đánh dấu nổi bật"
                  />
                  <span className="text-xs text-muted-foreground">
                    {product.featured ? "Trên trang chủ" : "Ẩn"}
                  </span>
                </div>
              </td>
              <td className={tableCellClasses}>
                {product.updatedAt ? new Date(product.updatedAt).toLocaleString("vi-VN") : "—"}
              </td>
              <td className={`${tableCellClasses} text-right`}>
                <Button variant="outline" size="sm" onClick={() => onEdit?.(product)}>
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

export default ProductTable;

import React from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ProductStatusBadge from "./ProductStatusBadge";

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
    <div className="rounded-lg border">
      <Table
        className="min-w-[860px] text-sm"
        containerClassName="max-h-[65vh] overflow-auto"
      >
        <TableHeader className="sticky top-0 z-10 bg-muted/70 backdrop-blur">
          <TableRow>
            <TableHead className="uppercase tracking-wide">Sản phẩm</TableHead>
            <TableHead className="uppercase tracking-wide">Chủ đề</TableHead>
            <TableHead className="uppercase tracking-wide">Giá</TableHead>
            <TableHead className="uppercase tracking-wide">SL tồn</TableHead>
            <TableHead className="uppercase tracking-wide text-center">Trạng thái</TableHead>
            <TableHead className="uppercase tracking-wide text-right">Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="flex gap-3">
                  <div className="h-16 w-16 overflow-hidden rounded-md bg-muted">
                    {product.thumb ? (
                      <img src={product.thumb} alt={product.name} className="h-full w-full object-cover" />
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
              </TableCell>
              <TableCell>{product.category}</TableCell>
              <TableCell>{formatPrice(product.price)}</TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{product.stock} bộ</p>
                  <p className="text-xs text-muted-foreground">Kho chính</p>
                </div>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex items-center justify-center gap-3">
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
              </TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm" onClick={() => onEdit?.(product)}>
                  Chỉnh sửa
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ProductTable;

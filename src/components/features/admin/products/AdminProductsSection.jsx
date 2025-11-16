import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ListFilter, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ProductFilters from "./ProductFilters";
import ProductTable from "./ProductTable";
import ProductForm from "./ProductForm";
import {
  listProducts,
  createProduct,
  updateProduct,
  listThemes,
  uploadProductImages,
} from "@/services/adminProductService";

const initialFilters = {
  search: "",
  category: "all",
  status: "all",
};

const AdminProductsSection = () => {
  const [filters, setFilters] = useState(initialFilters);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [themes, setThemes] = useState([]);
  const [themesLoading, setThemesLoading] = useState(false);

  const normalizedFilters = useMemo(
    () => ({
      search: filters.search?.trim() || undefined,
      category: filters.category !== "all" ? filters.category : undefined,
      status: filters.status !== "all" ? filters.status : undefined,
    }),
    [filters],
  );

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProducts(normalizedFilters);
      setProducts(data);
    } catch (err) {
      console.error("Failed to fetch products", err);
      setError("Không thể tải danh sách sản phẩm.");
    } finally {
      setLoading(false);
    }
  }, [normalizedFilters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const loadThemes = async () => {
      setThemesLoading(true);
      try {
        const data = await listThemes();
        setThemes(data);
      } catch (err) {
        console.error("Failed to load themes", err);
        toast.error("Không thể tải danh sách chủ đề.");
      } finally {
        setThemesLoading(false);
      }
    };

    loadThemes();
  }, []);

  const handleChangeFilters = (nextFilters) => setFilters(nextFilters);
  const handleResetFilters = () => setFilters(initialFilters);

  const handleOpenCreate = () => {
    setFormMode("create");
    setSelectedProduct(null);
    setFormOpen(true);
  };

  const handleEditProduct = (product) => {
    setFormMode("edit");
    setSelectedProduct(product);
    setFormOpen(true);
  };

  const handleSubmitForm = async (values) => {
    const { pendingFiles = [], replaceAllImages, imageStartOrder, themeName, ...baseValues } = values;
    try {
      const payload = {
        name: baseValues.name,
        sku: baseValues.sku,
        themeId: baseValues.themeId,
        price: baseValues.price,
        age: baseValues.age,
        bricks: baseValues.bricks,
        stock: baseValues.stock,
        description: baseValues.description,
      };

      let targetProduct;
      if (formMode === "create") {
        targetProduct = await createProduct(payload);
        toast.success(`Đã thêm ${targetProduct.name}`);
      } else if (selectedProduct) {
        targetProduct = await updateProduct(selectedProduct.id, payload);
        toast.success(`Đã lưu ${targetProduct?.name ?? "sản phẩm"}`);
      }

      if (targetProduct && pendingFiles.length) {
        const startOrder = replaceAllImages ? 1 : imageStartOrder;
        await uploadProductImages(targetProduct.id, pendingFiles, {
          startingOrder: startOrder,
          themeName: themeName || targetProduct.category,
          productCode: targetProduct.sku,
        });
        toast.success(`Đã tải ${pendingFiles.length} ảnh cho ${targetProduct.name}`);
      }
      await fetchProducts();
    } catch (err) {
      console.error("Failed to save product", err);
      toast.error("Không thể lưu sản phẩm. Hãy thử lại.");
      throw err;
    }
  };

  const handleToggleStatus = async (product, nextStatus) => {
    try {
      const nextStock = nextStatus === "available" ? Math.max(product.stock ?? 0, 1) : 0;
      await updateProduct(product.id, {
        name: product.name,
        sku: product.sku,
        themeId: product.themeId,
        price: product.price,
        age: product.age,
        bricks: product.bricks,
        stock: nextStock,
        description: product.description ?? "",
      });
      toast.success(`${product.name}: trạng thái -> ${nextStatus}`);
      await fetchProducts();
    } catch (err) {
      console.error("Failed to toggle product status", err);
      toast.error("Không cập nhật được trạng thái.");
    }
  };

  const handleToggleFeatured = async (product, featured) => {
    toast.info("Tính năng nổi bật sẽ được cập nhật khi backend hỗ trợ.");
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <CardTitle>Quản lý sản phẩm</CardTitle>
          <p className="text-sm text-muted-foreground">
            Danh sách sản phẩm đang lấy trực tiếp từ API backend. Các thao tác lưu sẽ cập nhật vào DB.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={fetchProducts} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Làm mới
          </Button>
          <Button variant="outline" size="sm" onClick={() => setFilters(initialFilters)}>
            <ListFilter className="mr-2 h-4 w-4" />
            Reset lọc
          </Button>
          <Button size="sm" onClick={handleOpenCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Thêm sản phẩm
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <ProductFilters
          filters={filters}
          onChange={handleChangeFilters}
          onReset={handleResetFilters}
          themes={themes}
          loading={themesLoading}
        />

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <ProductTable
          products={products}
          loading={loading}
          onEdit={handleEditProduct}
          onToggleStatus={handleToggleStatus}
          onToggleFeatured={handleToggleFeatured}
        />
      </CardContent>

      <ProductForm
        open={formOpen}
        mode={formMode}
        initialData={selectedProduct}
        themes={themes}
        themesLoading={themesLoading}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitForm}
      />
    </Card>
  );
};

export default AdminProductsSection;

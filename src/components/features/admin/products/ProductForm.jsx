import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { UploadDropzoneProgress } from "@/components/ui/upload-dropzone-progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const buildEmptyForm = (defaultThemeId = "") => ({
  name: "",
  sku: "",
  themeId: defaultThemeId,
  price: "",
  age: "",
  bricks: "",
  stock: "",
  description: "",
});

const toNullableNumber = (value) => {
  if (value === "" || value === null || value === undefined) {
    return null;
  }
  const numeric = Number(value);
  return Number.isNaN(numeric) ? null : numeric;
};

const ProductForm = ({
  open,
  mode = "create",
  initialData,
  onClose,
  onSubmit,
  themes = [],
  themesLoading = false,
}) => {
  const themeOptions = themes.map((theme) => ({ value: String(theme.id), label: theme.name }));
  const defaultThemeId = themeOptions[0]?.value ?? "";

  const [formData, setFormData] = useState(buildEmptyForm(defaultThemeId));
  const [saving, setSaving] = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [replaceAllImages, setReplaceAllImages] = useState(false);
  const [dropzoneProgresses, setDropzoneProgresses] = useState([]);
  const [dropzonePending, setDropzonePending] = useState(false);

  const existingImages = initialData?.images ?? [];
  const pendingStartOrder = replaceAllImages ? 1 : existingImages.length + 1;
  const selectedThemeName = themeOptions.find((option) => option.value === formData.themeId)?.label ?? "";

  useEffect(() => {
    if (!open) {
      return;
    }

    const nextForm = initialData
      ? {
          ...buildEmptyForm(defaultThemeId),
          ...initialData,
          themeId: initialData.themeId ? String(initialData.themeId) : defaultThemeId,
          price: initialData.price ?? "",
          age: initialData.age ?? "",
          bricks: initialData.bricks ?? "",
          stock: initialData.stock ?? "",
          description: initialData.description ?? "",
        }
      : buildEmptyForm(defaultThemeId);

    setFormData(nextForm);
    setPendingFiles([]);
    setReplaceAllImages(mode === "create");
    setDropzoneProgresses([]);
  }, [open, initialData, defaultThemeId, mode]);

  useEffect(() => () => {
    pendingFiles.forEach((item) => {
      if (item.preview) {
        URL.revokeObjectURL(item.preview);
      }
    });
  }, [pendingFiles]);

  const dialogTitle = useMemo(
    () => (mode === "create" ? "Thêm sản phẩm" : "Chỉnh sửa sản phẩm"),
    [mode],
  );

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDropzoneUpload = (files) => {
    const list = Array.from(files ?? []);
    if (!list.length) {
      return;
    }

    setDropzonePending(true);

    const newEntries = list.map((file, index) => ({
      id: `${Date.now()}-${index}`,
      file,
      preview: URL.createObjectURL(file),
      order: pendingStartOrder + index,
    }));

    const newProgresses = list.map((file, index) => ({
      objectInfo: { key: `${Date.now()}-${index}` },
      type: file.type || "image/*",
      name: file.name,
      size: file.size,
      progress: 1,
      status: "completed",
    }));

    setPendingFiles((prev) => [...prev, ...newEntries]);
    setDropzoneProgresses((prev) => [...prev, ...newProgresses].slice(-8));
    setDropzonePending(false);
  };

  const handleRemovePendingFile = (id) => {
    setPendingFiles((prev) => {
      const target = prev.find((file) => file.id === id);
      if (target?.preview) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((file) => file.id !== id);
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        themeId: formData.themeId,
        price: Number(formData.price) || 0,
        age: toNullableNumber(formData.age),
        bricks: toNullableNumber(formData.bricks),
        stock: toNullableNumber(formData.stock),
        description: formData.description?.trim() || "",
        pendingFiles: pendingFiles.map((item) => item.file),
        replaceAllImages,
        imageStartOrder: pendingStartOrder,
        themeName: selectedThemeName,
      };

      await onSubmit?.(payload);
      onClose?.();
    } finally {
      setSaving(false);
    }
  };

  const dropzoneControl = {
    upload: handleDropzoneUpload,
    isPending: dropzonePending,
    progresses: dropzoneProgresses,
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose?.()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>
              Liên kết trực tiếp đến schema SanPham. Điền thông tin chính xác để đồng bộ với backend.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Tên sản phẩm</Label>
              <Input
                value={formData.name}
                onChange={(event) => handleChange("name", event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>SKU / Mã SP</Label>
              <Input
                value={formData.sku}
                onChange={(event) => handleChange("sku", event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Chủ đề</Label>
              <Select
                value={formData.themeId}
                disabled={themesLoading || themeOptions.length === 0}
                onValueChange={(value) => handleChange("themeId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={themesLoading ? "Đang tải..." : "Chọn chủ đề"} />
                </SelectTrigger>
                <SelectContent>
                  {themeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Giá bán (VND)</Label>
              <Input
                type="number"
                min="0"
                step="1000"
                value={formData.price}
                onChange={(event) => handleChange("price", event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Độ tuổi</Label>
              <Input
                type="number"
                min="1"
                value={formData.age}
                onChange={(event) => handleChange("age", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Số mảnh ghép</Label>
              <Input
                type="number"
                min="0"
                value={formData.bricks}
                onChange={(event) => handleChange("bricks", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Tồn kho</Label>
              <Input
                type="number"
                min="0"
                value={formData.stock}
                onChange={(event) => handleChange("stock", event.target.value)}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Mô tả</Label>
              <Textarea
                rows={3}
                value={formData.description}
                onChange={(event) => handleChange("description", event.target.value)}
                placeholder="Thông tin nổi bật, tình trạng sản phẩm..."
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="flex items-center justify-between">
                <span>Ảnh sản phẩm</span>
                <span className="text-xs text-muted-foreground">
                  Ảnh thứ tự 1 là ảnh chính • {existingImages.length} ảnh đang lưu
                </span>
              </Label>
              <UploadDropzoneProgress
                control={dropzoneControl}
                accept="image/*"
                description={{
                  maxFiles: 8,
                  maxFileSize: "5MB",
                  fileTypes: "Ảnh .jpg .png .webp",
                }}
                uploadOverride={handleDropzoneUpload}
              />
              <p className="text-xs text-muted-foreground">
                Backend sẽ tự đổi tên thành MaSP_1.webp, MaSP_2.webp... Hãy thêm ảnh theo đúng thứ tự mong muốn.
              </p>
              <div className="flex items-center justify-between rounded-lg border px-3 py-2">
                <div>
                  <Label className="text-sm font-medium">Ghi đè toàn bộ ảnh</Label>
                  <p className="text-xs text-muted-foreground">
                    Bật nếu bạn muốn tải lại từ ảnh số 1 (ảnh cũ sẽ bị xóa trước khi lưu ảnh mới).
                  </p>
                </div>
                <Switch checked={replaceAllImages} onCheckedChange={setReplaceAllImages} />
              </div>
              <div className="space-y-3">
                {existingImages.length > 0 && !replaceAllImages && (
                  <div className="space-y-2 rounded-lg border p-3">
                    <p className="text-sm font-semibold">Ảnh hiện có</p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-24">Ảnh</TableHead>
                          <TableHead>Thông tin</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {existingImages.map((image) => (
                          <TableRow key={image.id ?? image.url}>
                            <TableCell>
                              <div className="h-14 w-14 overflow-hidden rounded bg-muted">
                                {image.url ? (
                                  <img src={image.url} alt={image.url} className="h-full w-full object-cover" />
                                ) : (
                                  <span className="text-xs text-muted-foreground">No img</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-xs">
                              <p className="font-semibold">Thứ tự: {image.order}</p>
                              <p>{image.isPrimary ? "Ảnh chính" : `Ảnh phụ #${image.order}`}</p>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
                {pendingFiles.length > 0 && (
                  <div className="space-y-2 rounded-lg border p-3">
                    <p className="text-sm font-semibold">Ảnh mới ({pendingFiles.length})</p>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-24">Ảnh</TableHead>
                          <TableHead>Thông tin</TableHead>
                          <TableHead className="w-20 text-right">Thao tác</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingFiles.map((item, index) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="h-14 w-14 overflow-hidden rounded bg-muted">
                                <img src={item.preview} alt={item.file.name} className="h-full w-full object-cover" />
                              </div>
                            </TableCell>
                            <TableCell className="text-xs">
                              <p className="font-semibold truncate">{item.file.name}</p>
                              <p>Sẽ lưu thành ảnh #{pendingStartOrder + index}</p>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button type="button" variant="ghost" size="sm" onClick={() => handleRemovePendingFile(item.id)}>
                                Xóa
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProductForm;

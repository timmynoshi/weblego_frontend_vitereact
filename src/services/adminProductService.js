import api from "@/services/api";

const THEME_FOLDER_OVERRIDES = {
  "Star Wars": "StarWars",
};

const resolveThemeFolder = (themeName) => {
  if (!themeName) return "";
  if (THEME_FOLDER_OVERRIDES[themeName]) {
    return THEME_FOLDER_OVERRIDES[themeName];
  }
  return themeName.replace(/[^a-zA-Z0-9]/g, "");
};

const buildImageUrl = (themeName, productCode, fileName) => {
  if (!themeName || !productCode || !fileName) {
    return null;
  }
  const folder = resolveThemeFolder(themeName);
  return `/product_images/${folder}/${productCode}/${fileName}`;
};

const deriveStatus = (stock) => {
  if (stock == null) return "available";
  if (stock <= 0) return "out_of_stock";
  if (stock < 11) return "low_stock";
  return "available";
};

const normalizeProduct = (item) => {
  const thumb = buildImageUrl(item.themeName, item.productCode, item.primaryImage);
  const normalizedStock = typeof item.stock === "number" ? item.stock : Number(item.stock ?? 0) || 0;
  const status = deriveStatus(normalizedStock);
  return {
    id: item.id,
    sku: item.productCode,
    name: item.name,
    themeId: item.themeId,
    category: item.themeName,
    price: item.price ?? 0,
    age: item.age ?? 0,
    bricks: item.brickCount ?? 0,
    stock: normalizedStock,
    status,
    featured: false,
    updatedAt: item.updatedAt ?? null,
    thumb,
    images:
      item.images?.map((img) => ({
        ...img,
        url: buildImageUrl(item.themeName, item.productCode, img.url),
      })) ?? [],
  };
};

const serializePayload = (payload) => ({
  productCode: payload.sku,
  name: payload.name,
  themeId: Number(payload.themeId),
  age: payload.age ? Number(payload.age) : null,
  price: payload.price ? Number(payload.price) : 0,
  brickCount: payload.bricks ? Number(payload.bricks) : null,
  stock: payload.stock ? Number(payload.stock) : null,
  description: payload.description ?? null,
});

export async function listThemes() {
  const response = await api.get("/admin/products/themes");
  return Array.isArray(response.data) ? response.data : [];
}

export async function listProducts(filters = {}) {
  const response = await api.get("/admin/products");
  const normalized = Array.isArray(response.data) ? response.data.map(normalizeProduct) : [];

  const { search, status, category } = filters;
  return normalized.filter((product) => {
    const matchesSearch = search
      ? product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.sku.toLowerCase().includes(search.toLowerCase())
      : true;
    const matchesStatus = status && status !== "all" ? product.status === status : true;
    const matchesCategory = category && category !== "all" ? String(product.themeId) === String(category) : true;
    return matchesSearch && matchesStatus && matchesCategory;
  });
}

export async function createProduct(payload) {
  const body = serializePayload(payload);
  const response = await api.post("/admin/products", body);
  return normalizeProduct(response.data);
}

export async function updateProduct(id, payload) {
  const body = serializePayload(payload);
  const response = await api.put(`/admin/products/${id}`, body);
  return normalizeProduct(response.data);
}

export async function uploadProductImages(productId, files, { startingOrder, themeName, productCode } = {}) {
  if (!files?.length) return [];
  const formData = new FormData();
  Array.from(files).forEach((file) => formData.append("files", file));
  if (typeof startingOrder === "number") {
    formData.append("startingOrder", String(startingOrder));
  }

  const response = await api.post(`/admin/products/${productId}/images`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  const raw = response.data ?? [];
  if (!themeName || !productCode) {
    return raw;
  }
  return raw.map((item) => ({
    ...item,
    url: buildImageUrl(themeName, productCode, item.url),
  }));
}

export default {
  listProducts,
  listThemes,
  createProduct,
  updateProduct,
  uploadProductImages,
};

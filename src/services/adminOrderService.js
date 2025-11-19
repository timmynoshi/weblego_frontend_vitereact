import api from "@/services/api";

const ORDER_STATUS_MAP = {
  ChoXacNhan: "pending",
  DaXacNhan: "processing",
  DangGiaoHang: "shipping",
  HoanTat: "completed",
  DaHuy: "cancelled",
};

const PAYMENT_STATUS_MAP = {
  ChoXuLy: "pending",
  ThanhCong: "success",
  ThatBai: "failed",
  HoanTien: "refunded",
};

const ORDER_STATUS_REVERSE = Object.fromEntries(Object.entries(ORDER_STATUS_MAP).map(([apiValue, uiValue]) => [uiValue, apiValue]));
const PAYMENT_STATUS_REVERSE = Object.fromEntries(Object.entries(PAYMENT_STATUS_MAP).map(([apiValue, uiValue]) => [uiValue, apiValue]));

const PAYMENT_METHOD_LABELS = {
  COD: "COD",
  ONLINE: "Online",
};

const padOrderCode = (id) => `HD-${String(id ?? "").padStart(5, "0")}`;

const mapOrderStatus = (value) => ORDER_STATUS_MAP[value] ?? "pending";
const mapPaymentStatus = (value) => PAYMENT_STATUS_MAP[value] ?? "pending";
const mapPaymentMethod = (value) => PAYMENT_METHOD_LABELS[value] ?? value ?? "—";

const normalizeOrderSummary = (order) => {
  const uiStatus = mapOrderStatus(order.status);
  const uiPayment = mapPaymentStatus(order.paymentStatus);

  return {
    id: order.orderId,
    code: padOrderCode(order.orderId),
    trackingCode: order.trackingCode ?? null,
    customerName: order.customerName ?? "—",
    customerEmail: order.email ?? order.username ?? "—",
    customerPhone: order.phoneNumber ?? "—",
    address: order.shippingAddress ?? "—",
    status: uiStatus,
    rawStatus: order.status,
    paymentStatus: uiPayment,
    rawPaymentStatus: order.paymentStatus,
    paymentMethod: mapPaymentMethod(order.paymentMethod),
    paymentMethodRaw: order.paymentMethod ?? null,
    total: Number(order.totalAmount ?? 0),
    createdAt: order.orderDate ?? null,
    updatedAt: order.orderDate ?? null,
  };
};

const normalizeOrderDetail = (order) => {
  const summary = normalizeOrderSummary(order);
  const paymentDetail = order.paymentDetail
    ? {
        id: order.paymentDetail.paymentId,
        amount: Number(order.paymentDetail.amount ?? summary.total),
        status: mapPaymentStatus(order.paymentDetail.status),
        rawStatus: order.paymentDetail.status,
        method: mapPaymentMethod(order.paymentDetail.method),
        methodRaw: order.paymentDetail.method ?? null,
        transactionCode: order.paymentDetail.transactionCode ?? order.paymentDetail.maGiaoDich ?? null,
        paidAt: order.paymentDetail.paidAt ?? order.paymentDetail.ngayThanhToan ?? null,
      }
    : null;

  return {
    ...summary,
    items: (order.items ?? []).map((item) => ({
      id: `${item.productId}-${item.productCode ?? item.productName}`,
      productId: item.productId,
      name: item.productName ?? item.productCode ?? "Sản phẩm",
      sku: item.productCode ?? "—",
      quantity: item.quantity ?? 0,
      price: Number(item.unitPrice ?? 0),
      total: Number(item.totalPrice ?? (item.unitPrice ?? 0) * (item.quantity ?? 0)),
      theme: item.themeName ?? "—",
      thumbnail: item.thumbnail ?? null,
    })),
    paymentDetail,
    paymentMethodRaw: order.paymentMethod ?? null,
  };
};

const buildQueryParams = (filters = {}) => {
  const params = {};
  if (filters.search) {
    params.search = filters.search;
  }
  if (filters.status && filters.status !== "all") {
    const apiStatus = ORDER_STATUS_REVERSE[filters.status];
    if (apiStatus) {
      params.status = apiStatus;
    }
  }
  if (filters.paymentStatus && filters.paymentStatus !== "all") {
    const apiPayment = PAYMENT_STATUS_REVERSE[filters.paymentStatus];
    if (apiPayment) {
      params.paymentStatus = apiPayment;
    }
  }
  return params;
};

export async function listOrders(filters = {}) {
  const response = await api.get("/admin/orders", { params: buildQueryParams(filters) });
  const raw = Array.isArray(response.data) ? response.data : [];
  return raw.map(normalizeOrderSummary);
}

export async function getOrderDetail(orderId) {
  const response = await api.get(`/admin/orders/${orderId}`);
  return normalizeOrderDetail(response.data);
}

export async function updateOrderStatus(orderId, nextStatus, trackingCode) {
  const apiStatus = ORDER_STATUS_REVERSE[nextStatus];
  if (!apiStatus) {
    throw new Error("Trạng thái không hợp lệ");
  }
  await api.patch(`/admin/orders/${orderId}/status`, {
    status: apiStatus,
    trackingCode: trackingCode ?? undefined,
  });
}

export async function updateOrderPayment(orderId, nextPaymentStatus, payload = {}) {
  const apiPaymentStatus = PAYMENT_STATUS_REVERSE[nextPaymentStatus];
  if (!apiPaymentStatus) {
    throw new Error("Trạng thái thanh toán không hợp lệ");
  }
  await api.patch(`/admin/orders/${orderId}/payment`, {
    paymentStatus: apiPaymentStatus,
    paymentMethod: payload.paymentMethod ?? undefined,
    transactionCode: payload.transactionCode ?? undefined,
  });
}

export default {
  listOrders,
  getOrderDetail,
  updateOrderStatus,
  updateOrderPayment,
};

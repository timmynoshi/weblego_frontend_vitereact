import { adminOrders } from "@/data/adminOrders";

const sleep = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

let inMemoryOrders = [...adminOrders];

export async function listOrders(filters = {}) {
  await sleep();
  const { search, status, paymentStatus } = filters;

  return inMemoryOrders.filter((order) => {
    const matchesSearch = search
      ? order.code.toLowerCase().includes(search.toLowerCase()) ||
        order.customerName.toLowerCase().includes(search.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(search.toLowerCase())
      : true;
    const matchesStatus = status ? order.status === status : true;
    const matchesPayment = paymentStatus ? order.paymentStatus === paymentStatus : true;
    return matchesSearch && matchesStatus && matchesPayment;
  });
}

export async function updateOrder(id, payload) {
  await sleep();
  inMemoryOrders = inMemoryOrders.map((order) =>
    order.id === id ? { ...order, ...payload, updatedAt: new Date().toISOString() } : order,
  );
  return inMemoryOrders.find((order) => order.id === id) ?? null;
}

export async function updateOrderStatus(id, status) {
  return updateOrder(id, { status });
}

export function resetAdminOrderMock() {
  inMemoryOrders = [...adminOrders];
}

export default {
  listOrders,
  updateOrder,
  updateOrderStatus,
  resetAdminOrderMock,
};

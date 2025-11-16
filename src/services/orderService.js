import api from './api';

const orderService = {
  // Tạo đơn hàng
  createOrder: async (orderData) => {
    const response = await api.post('/order/create', orderData);
    return response.data;
  },

  // Lấy đơn hàng theo ID
  getOrderById: async (orderId) => {
    const response = await api.get(`/order/${orderId}`);
    return response.data;
  },

  // Lấy danh sách đơn hàng của user
  getMyOrders: async () => {
    const response = await api.get('/order/my-orders');
    return response.data;
  },
};

export default orderService;

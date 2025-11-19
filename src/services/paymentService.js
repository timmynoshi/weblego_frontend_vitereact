import api from './api';

const paymentService = {
  createMomoPayment: async (orderId) => {
    const response = await api.post('/payment/momo/create', { orderId });
    return response.data;
  },
};

export default paymentService;

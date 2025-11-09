import api from './api';

export const getWishlist = async () => {
  try {
    const response = await api.get('/wishlist');
    return response.data;
  } catch (error) {
    console.error('Error fetching wishlist:', error.response?.data || error.message);
    throw error;
  }
};

export const getWishlistIds = async () => {
  try {
    const response = await api.get('/wishlist/ids');
    return response.data;
  } catch (error) {
    console.error('Error fetching wishlist IDs:', error.response?.data || error.message);
    throw error;
  }
};

export const toggleWishlist = async (productId) => {
  try {
    const response = await api.post(`/wishlist/toggle/${productId}`);
    return response.data;
  } catch (error) {
    console.error('Error toggling wishlist:', error.response?.data || error.message);
    throw error;
  }
};

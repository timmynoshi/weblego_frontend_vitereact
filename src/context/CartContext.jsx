import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCart, addToCart as apiAddToCart, updateCartItem as apiUpdateCartItem, removeFromCart as apiRemoveFromCart } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const clearCart = useCallback(() => {
      setCart(null);
  }, []);

  const fetchCart = useCallback(async (options = {}) => {
    const { showLoading = true } = options;
    if (!user) {
      clearCart();
      setLoading(false);
      return;
    }
    try {
      if (showLoading) {
        setLoading(true);
      }
      const cartData = await getCart();
      setCart(cartData);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error("Failed to fetch cart:", err);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, [user, clearCart]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity) => {
    try {
      await apiAddToCart(productId, quantity);
      await fetchCart({ showLoading: false }); // Refresh cart after adding without full-page loading
    } catch (err) {
      console.error("Failed to add to cart:", err);
      // Optionally, set an error state to show in the UI
    }
  };

  const updateCartItem = async (productId, quantity) => {
    try {
      await apiUpdateCartItem(productId, quantity);
      await fetchCart({ showLoading: false }); // Refresh cart after updating without full-page loading
    } catch (err) {
      console.error("Failed to update cart item:", err);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await apiRemoveFromCart(productId);
      await fetchCart({ showLoading: false }); // Refresh cart after removing without full-page loading
    } catch (err) {
      console.error("Failed to remove from cart:", err);
    }
  };

  const value = {
    cart,
    cartItemsCount: cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    loading,
    error,
    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getWishlistIds, toggleWishlist as apiToggleWishlist } from '../services/wishlistService';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchWishlistIds = useCallback(async () => {
    if (!user) {
      setWishlistIds(new Set());
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const ids = await getWishlistIds();
      setWishlistIds(new Set(ids));
    } catch (err) {
      console.error("Failed to fetch wishlist IDs:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlistIds();
  }, [fetchWishlistIds]);

  const toggleWishlist = async (productId) => {
    if (!user) {
      console.error("User not logged in");
      // Optionally, trigger login modal or redirect
      return;
    }
    
    const originalWishlist = new Set(wishlistIds);
    
    // Optimistic update
    const newWishlist = new Set(originalWishlist);
    if (newWishlist.has(productId)) {
      newWishlist.delete(productId);
    } else {
      newWishlist.add(productId);
    }
    setWishlistIds(newWishlist);

    try {
      await apiToggleWishlist(productId);
      // The API call was successful, state is already updated.
    } catch (err) {
      console.error("Failed to toggle wishlist:", err);
      // If it failed, revert to the original state
      setWishlistIds(originalWishlist);
    }
  };

  const isFavorite = (productId) => {
    return wishlistIds.has(productId);
  };

  const value = {
    wishlistIds,
    toggleWishlist,
    isFavorite,
    loading,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

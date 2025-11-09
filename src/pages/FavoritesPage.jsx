import React, { useState, useEffect } from 'react';
import { getWishlist } from '@/services/wishlistService';
import ProductCard from '@/components/features/ProductCard';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const FavoritesPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const data = await getWishlist();
        setWishlist(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  if (loading) {
    return <div className="container mx-auto p-8 text-center">Đang tải danh sách yêu thích...</div>;
  }

  if (error) {
    return <div className="container mx-auto p-8 text-center text-red-500">Lỗi: {error}</div>;
  }

  if (wishlist.length === 0) {
    return (
      <div className="container mx-auto p-8 text-center">
        <Heart className="mx-auto h-24 w-24 text-gray-400" />
        <h2 className="mt-6 text-2xl font-semibold">Danh sách yêu thích trống</h2>
        <p className="mt-2 text-gray-500">Hãy thêm các sản phẩm bạn yêu thích vào đây nhé!</p>
        <Button asChild className="mt-6">
          <Link to="/products">Khám phá sản phẩm</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Sản phẩm yêu thích</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default FavoritesPage;

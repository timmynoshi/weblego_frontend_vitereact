import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById } from '@/services/productService';
import { CardContent, CardTitle } from "@/components/ui/card";
import { Button as UIButton } from "@/components/ui/button";
import { Button as AnimatedButton } from "@/components/animate-ui/components/buttons/button";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Heart, Plus, Minus } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { toast } from 'sonner';
import classicLogo from '@/assets/images/theme_images/classic-logo.png';
import cityLogo from '@/assets/images/theme_images/city-logo.png';
import technicLogo from '@/assets/images/theme_images/technic-logo.png';
import brickheadzLogo from '@/assets/images/theme_images/brickheadz-logo.png';
import starwarsLogo from '@/assets/images/theme_images/starwars-logo.png';
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const ProductDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { user } = useAuth();
    const { isFavorite, toggleWishlist } = useWishlist();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [imageLoading, setImageLoading] = useState(true);

    const themeFolderMap = {
        'Classic': 'Classic',
        'City': 'City',
        'Technic': 'Technic',
        'BrickHeadz': 'BrickHeadz',
        'Star Wars': 'StarWars',
    };

    const themeFolder = themeFolderMap[product?.tenChuDe];

    const getImageUrl = useCallback((imageName) => {
        return themeFolder && product?.maSP && imageName
            ? `/product_images/${themeFolder}/${product.maSP}/${imageName}`
            : "https://via.placeholder.com/400";
    }, [themeFolder, product?.maSP]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const data = await getProductById(id);
                if (data) {
                    setProduct(data);
                    const fallbackImages = Array.isArray(data.hinhAnhPhu)
                        ? data.hinhAnhPhu
                        : data.hinhAnhPhu
                            ? [data.hinhAnhPhu]
                            : [];
                    const preferredImage = data.hinhAnhChinh || fallbackImages[0] || null;
                    setSelectedImage(preferredImage);
                } else {
                    setProduct(null);
                }
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const resolvedImageUrl = useMemo(() => {
        if (!selectedImage) return null;
        return getImageUrl(selectedImage);
    }, [selectedImage, product?.maSP, product?.tenChuDe]);

    useEffect(() => {
        if (!resolvedImageUrl) {
            setImageLoading(false);
            return;
        }

        setImageLoading(true);
        const previewImage = new Image();
        const handleLoad = () => setImageLoading(false);
        const handleError = () => setImageLoading(false);
        previewImage.addEventListener('load', handleLoad);
        previewImage.addEventListener('error', handleError);
        previewImage.src = resolvedImageUrl;

        return () => {
            previewImage.removeEventListener('load', handleLoad);
            previewImage.removeEventListener('error', handleError);
        };
    }, [resolvedImageUrl]);

    const handleAddToCart = async () => {
        if (!user) {
            toast.error("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.");
            navigate('/login');
            return;
        }
        if (!product) return;
        try {
            await addToCart(product.id, quantity);
            toast.success(`${quantity} sản phẩm "${product.tenSP}" đã được thêm vào giỏ hàng!`);
        } catch (error) {
            toast.error("Đã xảy ra lỗi khi thêm sản phẩm.");
            console.error("Failed to add to cart:", error);
        }
    };

    const handleWishlistToggle = () => {
        if (!user) {
            toast.error("Vui lòng đăng nhập để thêm sản phẩm vào danh sách yêu thích.");
            navigate('/login');
            return;
        }
        if (!product) return;
        
        const currentlyIsFavorite = isFavorite(product.id);
        toggleWishlist(product.id);
        toast.success(currentlyIsFavorite ? "Đã xóa khỏi danh sách yêu thích" : "Đã thêm vào danh sách yêu thích");
    };

    if (loading) {
        return <div className="container mx-auto px-4 py-8">Loading...</div>;
    }

    if (error) {
        return <div className="container mx-auto px-4 py-8">Error: {error.message}</div>;
    }

    if (!product) {
        return <div className="container mx-auto px-4 py-8">Product not found</div>;
    }

    const additionalImages = Array.isArray(product.hinhAnhPhu)
        ? product.hinhAnhPhu
        : product.hinhAnhPhu
            ? [product.hinhAnhPhu]
            : [];
    const allImages = [product.hinhAnhChinh, ...additionalImages].filter(Boolean);

    const themeLogoMap = {
        'Classic': classicLogo,
        'City': cityLogo,
        'Technic': technicLogo,
        'BrickHeadz': brickheadzLogo,
        'Star Wars': starwarsLogo,
    };

    const logoUrl = themeLogoMap[product.tenChuDe];

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                <CardContent className="p-6 md:col-span-3">
                    <div className="grid grid-cols-[auto_1fr] items-center border">
                        <div className="flex flex-col space-y-4 overflow-y-auto max-h-[500px] p-4 bg-slate-100 h-full">
                            {allImages.map((image, index) => (
                                <div
                                    key={index}
                                    className={`w-20 aspect-square flex-shrink-0 cursor-pointer rounded-md bg-white shadow-sm transition-all duration-200 ring-offset-2 ring-offset-slate-100 overflow-hidden ${selectedImage === image
                                        ? 'ring-2 ring-red-500'
                                        : 'ring-1 ring-red-100 hover:ring-red-500/70'}`}
                                    onClick={() => setSelectedImage(image)}
                                >
                                    <img
                                        src={getImageUrl(image)}
                                        alt={`${product.tenSP} thumbnail ${index + 1}`}
                                        className="w-full h-full object-contain bg-white rounded-md"
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="relative w-full h-[500px] bg-white">
                            {imageLoading && (
                                <Skeleton className="absolute inset-0" />
                            )}
                            <img
                                key={resolvedImageUrl}
                                src={resolvedImageUrl ?? ''}
                                alt={product.tenSP}
                                className={`w-full h-full object-contain p-6 transition-opacity duration-300 ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
                            />
                            <div className="absolute top-4 left-4 bg-stone-900/60 text-white text-sm font-semibold px-2 py-1 border rounded-lg">
                                {allImages.indexOf(selectedImage) + 1} / {allImages.length}
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardContent className="p-6 md:col-span-2 mt-15">
                    <div className="flex justify-between items-start mb-2">
                        <CardTitle className="text-2xl font-bold">{product.tenSP}</CardTitle>
                        <div className="pt-2 px-2">
                            {logoUrl ? (
                                <img src={logoUrl} alt={`${product.tenChuDe} Logo`} className="h-6 object-contain" />
                            ) : (
                                <span className="text-xl font-semibold">{product.tenChuDe}</span>
                            )}
                        </div>
                    </div>
                    <p className="text-2xl font-bold mb-4 pt-3 text-red-600">{product.donGia.toLocaleString()}<sup className="text-sm"> ₫</sup></p>
                    
                    <Separator className="my-8" />

                    <div className="flex justify-around text-center mb-8">
                        <div>
                            <p className="text-2xl font-bold">#{product.maSP}</p>
                            <p className="text-base text-gray-500">ID</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{product.doTuoi}+</p>
                            <p className="text-base text-gray-500">Tuổi</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{product.soLuongGach}</p>
                            <p className="text-base text-gray-500">Gạch</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 mb-4">
                        <p className="text-base font-medium">Số lượng:</p>
                        <div className="flex items-center border rounded-md">
                            <UIButton variant="ghost" size="icon" onClick={() => setQuantity(q => Math.max(1, q - 1))}>
                                <Minus className="h-4 w-4" />
                            </UIButton>
                            <Input
                                type="number"
                                className="w-16 text-center border-l border-r rounded-none"
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                            />
                            <UIButton variant="ghost" size="icon" onClick={() => setQuantity(q => q + 1)}>
                                <Plus className="h-4 w-4" />
                            </UIButton>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 pt-3">
                        <AnimatedButton size="lg" className="w-full" onClick={handleAddToCart}>
                            <ShoppingCart className="mr-2 h-6 w-6" />
                            Thêm vào giỏ
                        </AnimatedButton>
                        {user && (
                            <AnimatedButton size="lg" variant="outline" className="w-full" onClick={handleWishlistToggle}>
                                <Heart className={`mr-2 h-6 w-6 ${isFavorite(product.id) ? 'text-red-500 fill-current' : 'text-gray-500'}`} />
                                {isFavorite(product.id) ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
                            </AnimatedButton>
                        )}
                    </div>
                </CardContent>
            </div>

        </div>
    );
};

export default ProductDetailPage;

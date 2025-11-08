import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getProductById } from '@/services/productService';
import { CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, ShoppingBag } from 'lucide-react';
import classicLogo from '@/assets/images/theme_images/classic-logo.png';
import cityLogo from '@/assets/images/theme_images/city-logo.png';
import technicLogo from '@/assets/images/theme_images/technic-logo.png';
import brickheadzLogo from '@/assets/images/theme_images/brickheadz-logo.png';
import starwarsLogo from '@/assets/images/theme_images/starwars-logo.png';

const ProductDetailPage = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const data = await getProductById(id);
                setProduct(data);
                if (data.hinhAnhChinh) {
                    setSelectedImage(data.hinhAnhChinh);
                }
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (loading) {
        return <div className="container mx-auto px-4 py-8">Loading...</div>;
    }

    if (error) {
        return <div className="container mx-auto px-4 py-8">Error: {error.message}</div>;
    }

    if (!product) {
        return <div className="container mx-auto px-4 py-8">Product not found</div>;
    }

    const themeFolderMap = {
        'Classic': 'Classic',
        'City': 'City',
        'Technic': 'Technic',
        'BrickHeadz': 'BrickHeadz',
        'Star Wars': 'StarWars',
    };

    const themeFolder = themeFolderMap[product.tenChuDe];
    
    const getImageUrl = (imageName) => {
        return themeFolder && product.maSP && imageName
            ? `/product_images/${themeFolder}/${product.maSP}/${imageName}`
            : "https://via.placeholder.com/400";
    }

    const allImages = [product.hinhAnhChinh, ...product.hinhAnhPhu].filter(Boolean);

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
                        <div className="flex flex-col space-y-2 overflow-y-auto max-h-[500px] p-4 bg-slate-100 h-full">
                            {allImages.map((image, index) => (
                                <div
                                    key={index}
                                    className={`w-20 aspect-square flex-shrink-0 cursor-pointer border-2 ${selectedImage === image ? 'border-primary' : 'border-transparent'}`}
                                    onClick={() => setSelectedImage(image)}
                                >
                                    <img
                                        src={getImageUrl(image)}
                                        alt={`${product.tenSP} thumbnail ${index + 1}`}
                                        className="w-full h-full object-contain bg-white"
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="relative w-full h-[500px] bg-white">
                            <img
                                src={getImageUrl(selectedImage)}
                                alt={product.tenSP}
                                className="w-full h-full object-contain"
                            />
                            <div className="absolute top-4 left-4 bg-stone-900/80 text-white text-sm font-semibold px-2 py-1 border rounded-md">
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

                    <div className="flex flex-col gap-4 pt-3">
                        <Button size="lg" className="w-full">
                            <ShoppingCart className="mr-2 h-6 w-6" />
                            Thêm vào giỏ
                        </Button>
                        <Button size="lg" variant="outline" className="w-full">
                            <ShoppingBag className="mr-2 h-6 w-6" />
                            Mua ngay
                        </Button>
                    </div>
                </CardContent>
            </div>
        </div>
    );
};

export default ProductDetailPage;

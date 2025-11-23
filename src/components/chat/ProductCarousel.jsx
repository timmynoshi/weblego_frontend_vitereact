import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, ShoppingCart } from 'lucide-react';

// Theme folder mapping to match ProductCard structure
const themeFolderMap = {
  'Classic': 'Classic',
  'City': 'City', 
  'Technic': 'Technic',
  'BrickHeadz': 'BrickHeadz',
  'Star Wars': 'StarWars',
};

// Map image URL from backend data to full URL matching ProductCard structure
const getImageUrl = (product) => {
  // If product has the full structure like ProductCard expects
  if (product.tenChuDe && product.maSP && product.hinhAnhChinh) {
    const themeFolder = themeFolderMap[product.tenChuDe];
    if (themeFolder) {
      return `/product_images/${themeFolder}/${product.maSP}/${product.hinhAnhChinh}`;
    }
  }
  
  // Fallback for chatbot products with image_url field
  if (product.image_url) {
    // If it's already a full URL, return as is
    if (product.image_url.startsWith('http')) return product.image_url;
    
    // Try to extract theme and product info from image_url if it's just filename
    // For now, use a simple path
    return `/product_images/${product.image_url}`;
  }
  
  // Final fallback
  return "/placeholder-lego.jpg";
};

const ProductCarousel = ({ products }) => {
  if (!products || products.length === 0) return null;

  return (
    <div className="flex overflow-x-auto space-x-2 px-1 py-3 scrollbar-hide snap-x snap-mandatory">
      {products.map((product) => (
        <Card
          key={product.product_id || product.id || product.name}
          className="min-w-[190px] max-w-[190px] flex-shrink-0 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 snap-center bg-white rounded-lg overflow-hidden"
        >
          <div className="h-32 relative overflow-hidden bg-white p-2 flex items-center justify-center">
            <img
              src={getImageUrl(product)}
              alt={product.name || product.tenSP}
              className="object-contain w-full h-full transition-transform hover:scale-105 duration-300"
              onError={(e) => { 
                e.currentTarget.src = "https://via.placeholder.com/110x96?text=LEGO"; 
              }}
            />
            {product.price && (
              <div className="absolute bottom-1 right-1 bg-black/80 backdrop-blur-sm text-white text-[9px] px-2 py-0.5 rounded-full font-medium shadow-sm">
                {Number(product.price).toLocaleString('vi-VN')}đ
              </div>
            )}
          </div>
          <CardContent className="p-2.5 space-y-1.5 bg-gray-50/50">
            <h4 className="font-medium text-[11px] leading-tight line-clamp-2 min-h-[32px] text-gray-700" title={product.name || product.tenSP}>
              {product.name || product.tenSP}
            </h4>
            <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1 border-t border-gray-100">
              <span className="font-medium">{product.pieces || product.soLuongGach || '—'} pcs</span>
              <Button size="icon" variant="ghost" className="h-6 w-6 rounded-full bg-white border border-gray-200 text-red-500 hover:bg-red-50 hover:border-red-200 shadow-sm transition-colors">
                <ShoppingCart className="w-3 h-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ProductCarousel;

import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

import brickheadzLogo from '../../assets/images/theme_images/brickheadz-logo.png';
import cityLogo from '../../assets/images/theme_images/city-logo.png';
import classicLogo from '../../assets/images/theme_images/classic-logo.png';
import starwarsLogo from '../../assets/images/theme_images/starwars-logo.png';
import technicLogo from '../../assets/images/theme_images/technic-logo.png';

const themeFolderMap = {
  'Classic': 'Classic',
  'City': 'City',
  'Technic': 'Technic',
  'BrickHeadz': 'BrickHeadz',
  'Star Wars': 'StarWars',
};

const themeLogoMap = {
  'Classic': classicLogo,
  'City': cityLogo,
  'Technic': technicLogo,
  'BrickHeadz': brickheadzLogo,
  'Star Wars': starwarsLogo,
};

function ProductCard({ product }) {
  const themeFolder = themeFolderMap[product.tenChuDe];
  const imageUrl = themeFolder && product.maSP && product.hinhAnhChinh
    ? `/product_images/${themeFolder}/${product.maSP}/${product.hinhAnhChinh}`
    : "https://via.placeholder.com/300";

  return (
    <Card className="w-full flex flex-col transition-transform hover:scale-101 hover:border-red-400">
      <CardHeader>
        <img
          src={imageUrl} // Placeholder image
          alt={product.tenSP}
          className="w-full h-40 object-contain mb-4 rounded-md"
        />
        <Separator className="my-4" />
      </CardHeader>
      <div className="flex-grow px-6">
        <CardTitle className="h-12">{product.tenSP}</CardTitle>
        <div className="flex items-center text-sm text-gray-500 mt-1">
            <span>Chủ đề : </span>
            {themeLogoMap[product.tenChuDe] && (
                <img src={themeLogoMap[product.tenChuDe]} alt={product.tenChuDe} className="h-4 ml-2" />
            )}
        </div>
        <p className="text-lg font-semibold my-2">{product.donGia.toLocaleString()}<sup> ₫</sup></p>
      </div>
      <CardFooter className="flex justify-between">
        <Link to={`/products/${product.maSP}`}>
          <Button variant="outline">Xem chi tiết</Button>
        </Link>
        <Button>Thêm vào giỏ</Button>
      </CardFooter>
    </Card>
  );
}

export default ProductCard;
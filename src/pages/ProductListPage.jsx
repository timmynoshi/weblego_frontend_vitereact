import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getProducts } from '../services/productService';
import FilterSidebar from '../components/features/FilterSidebar';
import ProductGrid from '../components/features/ProductGrid';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

function ProductListPage() {
  const location = useLocation();
  const [allProducts, setAllProducts] = useState([]); // Store all fetched products
  const [filteredProducts, setFilteredProducts] = useState([]); // Store filtered products
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter states
  const [selectedThemes, setSelectedThemes] = useState([]);
  const [ageRange, setAgeRange] = useState([0, 100]);
  const [priceRange, setPriceRange] = useState([0, 25000000]);
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 6;

  // Derived filter options
  const [uniqueThemes, setUniqueThemes] = useState([]);

  // Calculate products for the current page
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  // Reset current page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedThemes, ageRange, priceRange]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        const products = Array.isArray(data) ? data : [];
        setAllProducts(products);
        setFilteredProducts(products);
        setLoading(false);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get('search') || '';
    setSearchQuery(query);
  }, [location.search]);

  // Effect to extract unique themes from allProducts
  useEffect(() => {
    if (allProducts.length > 0) {
      const themes = [...new Set(allProducts.map(product => product.tenChuDe))];
      setUniqueThemes(themes);
    }
  }, [allProducts]);

  // Effect for filtering products whenever filter states or allProducts change
  useEffect(() => {
    let currentFilteredProducts = allProducts;

    // Filter by search query
    if (searchQuery) {
      currentFilteredProducts = currentFilteredProducts.filter(product =>
        product.tenSP.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.tenChuDe.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by theme
    if (selectedThemes.length > 0) {
      currentFilteredProducts = currentFilteredProducts.filter(product =>
        selectedThemes.includes(product.tenChuDe)
      );
    }

    // Filter by age range
    currentFilteredProducts = currentFilteredProducts.filter(product => {
      if (product.doTuoi === null || product.doTuoi === undefined) return true; // Or false, depending on desired behavior
      return product.doTuoi >= ageRange[0] && product.doTuoi <= ageRange[1];
    });

    // Filter by price range
    currentFilteredProducts = currentFilteredProducts.filter(product => {
      if (product.donGia === null || product.donGia === undefined) return true;
      return product.donGia >= priceRange[0] && product.donGia <= priceRange[1];
    });

    setFilteredProducts(currentFilteredProducts);
  }, [allProducts, searchQuery, selectedThemes, ageRange, priceRange]);

  const handleThemeChange = (theme, checked) => {
    setSelectedThemes(prev =>
      checked ? [...prev, theme] : prev.filter(t => t !== theme)
    );
  };

  const navigate = useNavigate();

  const clearFilters = () => {
    setSelectedThemes([]);
    setAgeRange([0, 100]); // Revert to hardcoded default
    setPriceRange([0, 50000000]);
    setSearchQuery(""); // Clear search query state
    navigate('/products'); // Navigate to clear search params from URL
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-10 px-8">
      {error && (
        <div className="md:col-span-12 mb-4">
          <Alert variant="destructive">
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        </div>
      )}
      {loading ? (
        <>
          {/* Filter Section Skeleton */}
          <div className="md:col-span-3">
            <div className="space-y-4">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-8 w-2/3 mt-4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-8 w-2/3 mt-4" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>

          {/* Product List Section Skeleton */}
          <div className="md:col-span-9">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-48 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Filter Section */}
          <div className="md:col-span-3">
            <FilterSidebar 
              uniqueThemes={uniqueThemes}
              selectedThemes={selectedThemes}
              handleThemeChange={handleThemeChange}
              ageRange={ageRange}
              setAgeRange={setAgeRange}
              priceRange={priceRange}
              setPriceRange={setPriceRange}
              clearFilters={clearFilters}
              setSearchQuery={setSearchQuery}
              navigate={navigate}
            />
          </div>

          {/* Product List Section */}
          <div className="md:col-span-9">
            {searchQuery && (
              <div className="mb-4">
                <h2 className="text-xl">
                  Kết quả tìm kiếm cho từ: <span className="font-bold">“{searchQuery}”</span>
                </h2>
                <p className="text-gray-500">{filteredProducts.length} kết quả được tìm thấy</p>
              </div>
            )}
            <ProductGrid products={currentProducts} />
            {totalPages > 1 && (
              <Pagination className="mt-8 mb-5">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="select-none"
                    />
                  </PaginationItem>
                  {[...Array(totalPages)].map((_, index) => (
                    <PaginationItem key={index}>
                      <PaginationLink
                        isActive={currentPage === index + 1}
                        onClick={() => setCurrentPage(index + 1)}
                        className="select-none"
                      >
                        {index + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="select-none"
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default ProductListPage
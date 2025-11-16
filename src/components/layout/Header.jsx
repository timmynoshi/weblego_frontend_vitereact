import logoIcon from "@/assets/images/logo/logo-bobrick-new.png";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, LayoutDashboard, LogOut, Menu, PackageCheck, Search, ShoppingCart, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

function Header() {
  const { user, logout } = useAuth();
  const { cartItemsCount } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      const query = searchQuery.trim();
      if (query) {
        // Check if the query is a product ID (numeric or starts with #)
        if (/^#?[0-9]+$/.test(query)) {
          const productId = query.startsWith('#') ? query.substring(1) : query;
          navigate(`/products/${productId}`);
        } else {
          navigate(`/products?search=${encodeURIComponent(query)}`);
        }
        setSearchQuery(""); // Clear the search input
      }
    }
  };

  return (
        <header className="relative flex items-center justify-between p-4 shadow-[0_8px_12px_-6px_rgba(0,0,0,0.1)] bg-background h-20">
          <div className="flex items-center gap-8">
            {/* Left: Logo */}
            <a href="/">
              <img src={logoIcon} alt="BoBrick logo" className="h-14 w-auto" />
            </a>
    
            {/* Center: Navigation */}
            <NavigationMenu>
              <NavigationMenuList className="gap-4">
            <NavigationMenuItem>
              <Link to="/products">
                <Button variant="ghost" className="text-base font-bold" style={{ fontFamily: 'Segoe UI' }}>SẢN PHẨM</Button>
              </Link>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <Link to="/discover">
                <Button variant="ghost" className="text-base font-bold" style={{ fontFamily: 'Segoe UI' }}>KHÁM PHÁ</Button>
              </Link>
            </NavigationMenuItem>              </NavigationMenuList>
            </NavigationMenu>
          </div>
    
          {/* Right: Search, Cart, Auth */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Tên sản phẩm hoặc ID"
                className="pl-10 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
              />
            </div>
    
            {user && (
              <Button asChild variant="ghost" size="icon" className="rounded-full relative">
                <Link to="/cart">
                  <ShoppingCart className="size-6" />
                  {cartItemsCount > 0 && (
                    <span className="absolute top-0 right-0 block h-4 w-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                      {cartItemsCount}
                    </span>
                  )}
                </Link>
              </Button>
            )}
    
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <User className="size-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="space-y-2 p-2">
                  <DropdownMenuItem asChild className="rounded-md py-2">
                    <Link to="/profile"><User className="mr-2 h-4 w-4" />Thông tin</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-md py-2">
                    <Link to="/favorites"><Heart className="mr-2 h-4 w-4" />Yêu thích</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-md py-2">
                    <Link to="/orders"><PackageCheck className="mr-2 h-4 w-4" />Đơn hàng</Link>
                  </DropdownMenuItem>
                  {user?.role && user.role.toLowerCase() === "admin" && (
                    <DropdownMenuItem asChild className="rounded-md py-2">
                      <Link to="/admin"><LayoutDashboard className="mr-2 h-4 w-4" />Quản lý</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        onSelect={(e) => e.preventDefault()}
                        className="rounded-md py-2 text-red-500"
                      >
                        <LogOut className="mr-2 h-4 w-4" />Đăng xuất
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Đăng xuất?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Bạn có chắc chắn muốn thoát khỏi tài khoản hiện tại?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={() => logout()}>
                          Đăng xuất
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
                        <Button asChild variant="outline" className="text-base">
                          <Link to="/login">Đăng nhập</Link>
                        </Button>            )}
          </div>
        </header>
  );
}



export default Header;

import { Routes, Route } from 'react-router-dom';
import Header from "@/components/layout/Header";
import AdminRoute from "@/components/routing/AdminRoute";
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import ProfilePage from '@/pages/ProfilePage';
import RegisterPage from '@/pages/RegisterPage'; // Added import
import ProductListPage from '@/pages/ProductListPage';
import ProductDetailPage from '@/pages/ProductDetailPage'; // Added import
import CartPage from '@/pages/CartPage'; // Added import
import FavoritesPage from '@/pages/FavoritesPage'; // Added import
import CheckoutPage from '@/pages/CheckoutPage';
import OrdersPage from '@/pages/OrdersPage';
import MomoResultPage from '@/pages/MomoResultPage';
import AdminDashboard from '@/pages/AdminDashboard';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { Toaster } from '@/components/ui/sonner';
import Chatbot from '@/components/chat';
import './App.css'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/products" element={<ProductListPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/payment/momo/result" element={<MomoResultPage />} />
              <Route
                path="/admin"
                element={(
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                )}
              />
            </Routes>
          </main>
          <Toaster />
          <Chatbot />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App

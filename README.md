# LEGO E-commerce Frontend (React + Vite)

Ứng dụng web bán LEGO BoBrick, xây bằng React 19 + Vite. Giao diện hỗ trợ đầy đủ tính năng mua sắm, giỏ hàng, quản trị, kết nối chatbot LangGraph và tích hợp thanh toán MoMo.

![Stack](https://img.shields.io/badge/React-19-61dafb?logo=react)

## ⚙️ Tech Stack

- **Framework:** React 19 + Vite 7
- **Routing:** React Router 7 App Router pattern
- **UI:** Tailwind CSS 4, shadcn/ui, Radix UI primitives, Lucide icons
- **State & Context:** React Context (Auth, Cart, Wishlist)
- **HTTP:** Axios (interceptor tự động đính JWT)
- **Charts & UI bổ trợ:** Recharts, Embla carousel, Sonner toaster
- **Chatbot UI:** Custom floating widget gọi FastAPI microservice (`/api/chat/message`)

## 🚀 Quick Start

### 1. Yêu cầu hệ thống
- Node.js >= 20
- npm 10+

### 2. Cài đặt
```bash
cd weblego_frontend_vitereact
npm install
```

### 3. Chạy dev server
```bash
npm run dev
# Mặc định: http://localhost:5173
```

### 4. Build & preview
```bash
npm run build   # build production vào dist/
npm run preview # chạy thử bản build
```

### 5. Lint
```bash
npm run lint
```

## 🔐 Environment & cấu hình

Hiện dự án chưa dùng biến môi trường Vite. Backend ASP.NET và chatbot FastAPI được cấu hình trực tiếp trong service:

- `src/services/api.js`: `baseURL = https://localhost:7191/api`
- `src/components/chat/Chatbot.jsx`: gọi `http://localhost:8000/api/chat/message`

Nếu cần tuỳ biến qua `.env`, bạn có thể tạo `VITE_BACKEND_URL` và `VITE_CHATBOT_URL`, sau đó cập nhật các service đọc từ `import.meta.env`.

## 🧱 Scripts package.json

| Lệnh          | Mô tả                               |
|---------------|-------------------------------------|
| `npm run dev` | Dev server Vite + HMR               |
| `npm run build` | Build production                  |
| `npm run preview` | Preview dist/ trên server local |
| `npm run lint` | ESLint với cấu hình React Hooks    |

## 🗂️ Project Structure (rút gọn)

```
src/
├── App.jsx                 # Định tuyến chính & provider
├── assets/                 # Logo, hình ảnh
├── components/
│   ├── layout/Header.jsx   # Header, search, auth menu
│   ├── chat/               # Widget chatbot + carousel gợi ý
│   └── ui/                 # Các component shadcn đã build (button, input,...)
├── context/
│   ├── AuthContext.jsx     # JWT login/logout, token refresh
│   ├── CartContext.jsx     # Đồng bộ giỏ hàng với API
│   └── WishlistContext.jsx # Yêu thích người dùng
├── pages/
│   ├── HomePage.jsx        # Trang chủ
│   ├── ProductListPage.jsx # Danh sách + filter
│   ├── ProductDetailPage.jsx
│   ├── CartPage.jsx, CheckoutPage.jsx, OrdersPage.jsx
│   ├── Login/Register/ProfilePage.jsx
│   ├── FavoritesPage.jsx
│   ├── AdminDashboard.jsx  # Quản lý sản phẩm/đơn hàng/người dùng
│   └── MomoResultPage.jsx  # Callback thanh toán MoMo
├── services/
│   ├── api.js              # Axios instance + interceptor
│   ├── authService.js, productService.js, cartService.js, ...
│   └── chatbotService.js   # Helper cho widget BB-8
└── main.jsx                # Mount React, router provider
```

## ✨ Tính năng nổi bật

1. **Auth & Profile** – Đăng nhập/đăng ký, lưu JWT trong localStorage, tự động logout khi token hết hạn (`AuthContext`).
2. **Catalogue & Search** – Trang sản phẩm với filter, tìm theo tên/ID trực tiếp từ header.
3. **Cart & Wishlist** – Đồng bộ backend via REST, badge realtime trong header (`CartContext`, `WishlistContext`).
4. **Checkout** – Flow nhiều bước, hỗ trợ thanh toán MoMo, trang kết quả riêng (`CheckoutPage`, `MomoResultPage`).
5. **Orders & Tracking** – Lịch sử đơn hàng, xem chi tiết, cập nhật trạng thái.
6. **Admin Dashboard** – Quản lý sản phẩm, người dùng, đơn hàng; dùng React Router guard `AdminRoute`.
7. **AI Chatbot** – Widget BB-8 gợi ý sản phẩm/FAQ, hiển thị carousel kết quả từ FastAPI LangGraph.
8. **UI/UX** – shadcn/ui + Tailwind 4, Sonner toast, Lucide icons, responsive layout.

## 🔗 Tích hợp backend

- **ASP.NET Core API**: cần chạy `weblego_backend_aspdotnet` (port 7191) để cung cấp dữ liệu sản phẩm, auth, giỏ hàng.
- **FastAPI Chatbot**: microservice `weblego_microservice_chatbot_fastapi` (port 8000) xử lý chat, search và tự động seed Qdrant.
- **MoMo Gateway**: kết quả thanh toán được trả về `MomoResultPage`.

## 📦 Triển khai

1. Build frontend: `npm run build`
2. Serve thư mục `dist/` bằng bất kỳ static host nào (Nginx, Vercel, Netlify...).
3. Đảm bảo cấu hình CORS/backend URL đúng (có thể dùng reverse proxy để ánh xạ `/api`).

---

Nếu cần bổ sung hướng dẫn Deploy cụ thể (Docker, CI/CD, env staging) cho frontend hoặc backend, hãy cho mình biết nhé! 

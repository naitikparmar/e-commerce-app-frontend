import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import "./index.css";
import { NavBar } from "./components/NavBar";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { UIContainer } from "./components/UIContainer";
import { AdminDashboardPage } from "./pages/AdminPage";
import { AdminSellerManagementPage } from "./pages/AdminSellerManagement";
import { AdminCustomersPage } from "./pages/AdminCustomersPage";
import { AdminProductsPage } from "./pages/AdminProductsPage";
import { AdminTransactionsPage } from "./pages/AdminTransactionsPage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { CartPage, HomePage, OrdersPage } from "./pages/CustomerPages";
import { SellerProductsPage } from "./pages/SellerPage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { useEffect } from "react";

function TitleManager() {
  const location = useLocation();
  useEffect(() => {
    const path = location.pathname;
    const base = "ShopHub";
    if (path === "/") document.title = `${base} · Products`;
    else if (path === "/login") document.title = `${base} · Login`;
    else if (path === "/register") document.title = `${base} · Sign Up`;
    else if (path === "/seller/products") document.title = `${base} · My Products`;
    else if (path === "/customer/cart") document.title = `${base} · Cart`;
    else if (path === "/customer/orders") document.title = `${base} · Orders`;
    else if (path.startsWith("/customer/products/")) document.title = `${base} · Product Details`;
    else if (path === "/profile") document.title = `${base} · Profile`;
    else if (path === "/admin/dashboard") document.title = `${base} · Admin Dashboard`;
    else if (path === "/admin/sellers") document.title = `${base} · Manage Sellers`;
    else if (path === "/admin/customers") document.title = `${base} · View Customers`;
    else if (path === "/admin/products") document.title = `${base} · All Products`;
    else if (path === "/admin/transactions") document.title = `${base} · Transactions`;
    else document.title = base;
  }, [location.pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <TitleManager />
      <NavBar />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/products"
            element={
              <ProtectedRoute roles={["seller"]}>
                <SellerProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/cart"
            element={
              <ProtectedRoute roles={["customer"]}>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/orders"
            element={
              <ProtectedRoute roles={["customer"]}>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route path="/customer/products/:productId" element={<ProductDetailsPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/sellers"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminSellerManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminCustomersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/transactions"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminTransactionsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <UIContainer />
    </BrowserRouter>
  );
}

export default App;

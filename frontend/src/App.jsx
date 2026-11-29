import { Routes, Route } from "react-router";

import Footer from "./components/Footer/Footer.jsx";
import Navbar from "./components/Navbar/Navbar.jsx";

import { HomePage } from "./pages/HomePage/HomePage.jsx";
import { SingleProductPage } from "./pages/SingleProductPage/SingleProductPage.jsx";
import { CreateProductPage } from "./pages/CreateProductPage/CreateProductPage.jsx";
import Auth from "./pages/Auth/Auth.jsx";
import ProfilePage from "./pages/ProfilePage/ProfilePage.jsx";
import Cart from "./pages/Cart/Cart.jsx";
import { CheckoutPage } from "./pages/CheckoutPage/CheckoutPage.jsx";
import OrdersPage from "./pages/OrdersPage/OrdersPage.jsx";
import { ProductPage } from "./pages/ProductPage/ProductPage.jsx";
import SellerDashboardPage from "./pages/SellerDashboardPage/SellerDashboardPage.jsx";
import { SingleSellerPage } from "./pages/SingleSellerPage/SingleSellerPage.jsx";
import { AllSellersPage } from "./pages/AllSellersPage/AllSellersPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage/AdminDashboardPage.jsx";

import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute.jsx";

import ChangePassword from "./pages/ChangePasswordPage/ChangePassword.jsx";
import AddressPage from "./pages/AddressPage/AddressPage.jsx";
import SellerProductsPage from "./components/SellerProductsPage/SellerProductsPage.jsx";
import AdminProductsPage from "./pages/AdminProductsPage/AdminProductsPage.jsx";
import SellerOrdersPage from "./pages/SellerOrdersPage/SellerOrdersPage.jsx";
import EditProductPage from "./pages/EditProductPage/EditProductPage.jsx";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route path="/products" element={<ProductPage />} />

        <Route path="/products/:productId" element={<SingleProductPage />} />

        <Route path="/auth" element={<Auth />} />

        <Route path="/sellers/:sellerId" element={<SingleSellerPage />} />

        <Route element={<ProtectedRoute allowedRoles={["user", "seller"]} />}>
          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/login-security" element={<ChangePassword />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/checkout" element={<CheckoutPage />} />

          <Route path="/orders" element={<OrdersPage />} />

          <Route path="/addresses" element={<AddressPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["seller"]}
              requireSellerApproval={true}
            />
          }
        >
          <Route path="/seller/dashboard" element={<SellerDashboardPage />} />

          <Route path="/seller/products" element={<SellerProductsPage />} />

          <Route path="/products/create" element={<CreateProductPage />} />

          <Route
            path="/seller/products/edit/:productId"
            element={<EditProductPage />}
          />

          <Route path="/seller/orders" element={<SellerOrdersPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

          <Route path="/sellers" element={<AllSellersPage />} />

          <Route path="/admin/products" element={<AdminProductsPage />} />
        </Route>
      </Routes>

      <Footer />
    </>
  );
}

export default App;

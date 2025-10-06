import "./App.css";
import { Routes, Route } from "react-router-dom";
import { Box } from "@mui/material";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import CartPage from "./pages/CartPage";
import RentalPage from "./pages/RentalPage"; // ✅ Correct name
import RentalDetailPage from "./pages/RentalDetailPage"; // ✅ Add this
import MyBookingsPage from "./pages/MyBookingsPage"; // ✅ Add this
import AdminRoute from "./components/AdminRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminUsers from "./pages/admin/AdminUsers";
// AdminRentalProducts temporarily comment out koro jotokhon create na korcho
// import AdminRentalProducts from "./pages/admin/AdminRentalProducts";

function App() {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      <Box component="main" sx={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cart" element={<CartPage />} />
          
          {/* Rental Routes */}
          <Route path="/rental" element={<RentalPage />} />
          <Route path="/rental/:id" element={<RentalDetailPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <AdminProducts />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            }
          />
          {/* Temporarily comment out - jotokhon file create na hocche
          <Route
            path="/admin/rental-products"
            element={
              <AdminRoute>
                <AdminRentalProducts />
              </AdminRoute>
            }
          />
          */}
        </Routes>
      </Box>

      <Footer />
    </Box>
  );
}

export default App;
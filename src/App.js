import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import LoginPage from "./components/LoginPage";
import AdminDashboard from "./components/AdminDashboard";
import HomePage from "./components/Home";
import ProductManagement from "./components/ProductManagement";
import ProductPage from "./components/ProductPage";
import ContentWatchPage from "./components/ContentWatchPage";
import MembershipManagement from "./components/MembershipManagement";
import ProfilePage from "./components/ProfilePage";

import "./App.css";
import UserManagement from "./components/UserManagement";
import RegisterPage from "./components/RegisterPage";
import CategoryManagement from "./components/CategoryManagement";
import AdminRoute from "./components/AdminRoute";

function App() {
  return (
    <Router>
      <NavBar />
      <div style={{ padding: 10 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/content/watch" element={<ContentWatchPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/register" element={<RegisterPage />} />
          {/* Admin routes */}
          {/* <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<ProductManagement />} />
          <Route path="/admin/memberships" element={<MembershipManagement />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/categories" element={<CategoryManagement />} /> */}

          <Route
            path="/admin-dashboard"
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
                <ProductManagement />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/memberships"
            element={
              <AdminRoute>
                <MembershipManagement />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <UserManagement />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/categories"
            element={
              <AdminRoute>
                <CategoryManagement />
              </AdminRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

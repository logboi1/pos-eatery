import React from "react";
import { Routes, Route } from "react-router-dom";
import { AuthProvider, Layout, LoginForm } from "./components";
import { ProductsPage, CheckoutPage, ReportsPage, AdminPage } from "./pages";
import { useAuth } from "./hooks";

function AppContent() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 mx-auto mb-4 border-2 rounded-full border-primary-600 border-t-transparent animate-spin" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ProductsPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        {user?.role === "admin" && (
          <Route path="/admin" element={<AdminPage />} />
        )}
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

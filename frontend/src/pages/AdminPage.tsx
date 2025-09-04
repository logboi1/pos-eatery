import React, { useState } from "react";
import { Shield, Package, Plus } from "lucide-react";
import { UserManagement, LoadingSpinner } from "../components";
import { useApi } from "../hooks";
import { api, formatCurrency } from "../lib";
import { Product } from "../types";

export function AdminPage() {
  const {
    data: products,
    loading,
    error,
    refetch,
  } = useApi<Product[]>(api.products.list);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", price: 0 });
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setCreateError("");

    try {
      await api.products.create(newProduct);
      setNewProduct({ name: "", price: 0 });
      setShowAddProduct(false);
      refetch();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create product");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-3">
        <Shield className="w-8 h-8 text-primary-600" />
        <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
      </div>

      {/* Product Management */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Package className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-bold text-gray-900">
              Product Management
            </h2>
          </div>
          <button
            onClick={() => setShowAddProduct(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Product</span>
          </button>
        </div>

        {showAddProduct && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Add New Product
            </h3>

            {createError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-red-700 text-sm">{createError}</p>
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Name
                </label>
                <input
                  type="text"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price (₦)
                </label>
                <input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      price: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={isCreating}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                >
                  {isCreating ? "Creating..." : "Create Product"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddProduct(false);
                    setCreateError("");
                    setNewProduct({ name: "", price: 0 });
                  }}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              Current Products
            </h3>
          </div>

          {loading ? (
            <div className="p-8">
              <LoadingSpinner text="Loading products..." />
            </div>
          ) : error ? (
            <div className="p-4">
              <p className="text-red-600">Error loading products: {error}</p>
            </div>
          ) : (
            <div className="divide-y">
              {products?.map((product) => (
                <div
                  key={product.id}
                  className="p-4 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {product.name}
                    </h4>
                    <p className="text-sm text-gray-600">ID: {product.id}</p>
                  </div>
                  <div className="text-lg font-bold text-primary-600">
                    {formatCurrency(product.price)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* User Management */}
      <UserManagement />
    </div>
  );
}

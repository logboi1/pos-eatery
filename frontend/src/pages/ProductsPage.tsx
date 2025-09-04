import React from "react";
import { Package, Plus } from "lucide-react";
import { ProductCard, LoadingSpinner } from "../components";
import { useApi, useCart } from "../hooks";
import { api, formatCurrency } from "../lib";
import { Product } from "../types";

export function ProductsPage() {
  const {
    data: products,
    loading,
    error,
  } = useApi<Product[]>(api.products.list);
  const { addToCart, items, total, itemCount } = useCart();
  const navigateToCheckout = () => {
    window.location.href = "/checkout";
  };
  const [search, setSearch] = React.useState("");

  // Filter products by search
  const filteredProducts = products?.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" text="Loading products..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">Error loading products: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Package className="w-8 h-8 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Menu Items</h1>
        </div>

        {itemCount > 0 && (
          <div className="bg-primary-600 text-white px-4 py-2 rounded-full">
            <span className="font-medium">
              {itemCount} items • {formatCurrency(total)}
            </span>
          </div>
        )}
      </div>

      {/* Search input */}
      <div className="mb-4">
        <input
          type="text"
          className="w-full md:w-1/2 px-4 py-2 border rounded-lg focus:outline-none focus:ring"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredProducts?.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={addToCart}
          />
        ))}
      </div>

      {/* Show Go to Checkout button if cart has items */}
      {itemCount > 0 && (
        <div className="flex justify-center py-6">
          <button
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold shadow"
            onClick={navigateToCheckout}
          >
            Go to Checkout
          </button>
        </div>
      )}

      {(!filteredProducts || filteredProducts.length === 0) && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            No products found
          </h2>
          <p className="text-gray-600">Add some products to get started</p>
        </div>
      )}
    </div>
  );
}

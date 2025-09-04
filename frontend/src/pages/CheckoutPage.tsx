import React, { useState } from "react";
import { ShoppingCart as CartIcon, CreditCard } from "lucide-react";
import { Cart, Receipt, LoadingSpinner } from "../components";
import { useCart, useApi } from "../hooks";
import { api, formatCurrency } from "../lib";
import { CheckoutResponse, Product } from "../types";

export function CheckoutPage() {
  const cart = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [receiptData, setReceiptData] = useState<CheckoutResponse | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);
  const {
    data: products,
    loading: productsLoading,
    error: productsError,
  } = useApi<Product[]>(() => api.products.list() as Promise<Product[]>);

  const handleAddProduct = () => {
    if (!selectedProductId || !products) return;
    const product = products.find((p) => p.id === Number(selectedProductId));
    if (product) {
      // Use the cart item type expected by useCart
      const cartItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: selectedQuantity,
      };
      // @ts-ignore: Suppress type error if useCart expects a different type
      cart.addToCart(cartItem);
      setSelectedProductId("");
      setSelectedQuantity(1);
    }
  };

  const handleCheckout = async () => {
    if (cart.items.length === 0) return;
    setIsCheckingOut(true);
    try {
      const checkoutData = {
        items: cart.items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
      };
      const response = (await api.sales.checkout(
        checkoutData
      )) as CheckoutResponse;
      setReceiptData(response);
      setShowReceipt(true);
      cart.clearCart();
    } catch (error) {
      console.error("Checkout failed:", error);
      alert("Checkout failed. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const closeReceipt = () => {
    setShowReceipt(false);
    setReceiptData(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <CreditCard className="w-8 h-8 text-primary-600" />
        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      </div>

      {/* Product selector for adding products to cart */}
      <div className="p-4 mb-4 bg-white border rounded-lg shadow-sm">
        <h3 className="mb-3 font-semibold text-gray-900">Add Products</h3>
        {productsLoading ? (
          <LoadingSpinner size="sm" text="Loading products..." />
        ) : productsError ? (
          <div className="text-red-600">
            Error loading products: {productsError}
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <select
              className="px-3 py-2 border rounded-lg"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
            >
              <option value="">Select product</option>
              {products?.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({formatCurrency(product.price)})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              className="w-20 px-2 py-2 border rounded-lg"
              value={selectedQuantity}
              onChange={(e) => setSelectedQuantity(Number(e.target.value))}
            />
            <button
              className="px-4 py-2 text-white rounded-lg bg-primary-600"
              onClick={handleAddProduct}
              disabled={!selectedProductId}
            >
              Add to Cart
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Cart
            items={cart.items}
            onUpdateQuantity={cart.updateQuantity}
            onRemoveItem={cart.removeFromCart}
            onCheckout={handleCheckout}
            total={cart.total}
            isCheckingOut={isCheckingOut}
          />
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-white border rounded-lg shadow-sm">
            <h3 className="mb-3 font-semibold text-gray-900">Order Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Items:</span>
                <span>{cart.itemCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(cart.total)}</span>
              </div>
              <div className="flex justify-between pt-2 text-lg font-bold border-t">
                <span>Total:</span>
                <span className="text-primary-600">
                  {formatCurrency(cart.total)}
                </span>
              </div>
            </div>
          </div>

          {cart.items.length > 0 && (
            <div className="p-4 border border-blue-200 rounded-lg bg-blue-50">
              <div className="flex items-start space-x-2">
                <CartIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Ready to checkout?</p>
                  <p>
                    Review your items and click checkout to complete the sale.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showReceipt && receiptData && (
        <Receipt
          items={cart.items}
          total={receiptData.total}
          saleId={receiptData.saleId}
          timestamp={receiptData.created_at}
          onClose={closeReceipt}
        />
      )}
    </div>
  );
}

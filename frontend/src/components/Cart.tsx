import React from "react";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { CartItem } from "../types";
import { formatCurrency } from "../lib";

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onCheckout: () => void;
  total: number;
  isCheckingOut?: boolean;
}

export function Cart({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  total,
  isCheckingOut = false,
}: CartProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="text-center text-gray-500">
          <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>Your cart is empty</p>
          <p className="text-sm">Add some items to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold text-gray-900">
          Cart ({items.length})
        </h2>
      </div>

      <div className="p-4 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">{item.name}</h3>
              <p className="text-sm text-gray-600">
                {formatCurrency(item.price)} each
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                className="p-1 rounded-md hover:bg-gray-100 transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>

              <span className="w-8 text-center font-medium">
                {item.quantity}
              </span>

              <button
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                className="p-1 rounded-md hover:bg-gray-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                onClick={() => onRemoveItem(item.id)}
                className="p-1 rounded-md hover:bg-red-100 text-red-600 transition-colors ml-2"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="w-20 text-right font-semibold">
              {formatCurrency(item.price * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t bg-gray-50">
        <div className="flex items-center justify-between mb-4">
          <span className="text-lg font-semibold">Total:</span>
          <span className="text-xl font-bold text-primary-600">
            {formatCurrency(total)}
          </span>
        </div>

        <button
          onClick={onCheckout}
          disabled={isCheckingOut || items.length === 0}
          className="w-full bg-success-600 text-white py-3 px-4 rounded-md font-medium hover:bg-success-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isCheckingOut ? "Processing..." : "Checkout"}
        </button>
      </div>
    </div>
  );
}

import React from "react";
import { Plus } from "lucide-react";
import { Product } from "../types";
import { formatCurrency } from "../lib";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <div className="transition-shadow bg-white border rounded-lg shadow-sm hover:shadow-md">
      <div className="p-4">
        <h3 className="mb-2 font-semibold text-gray-900">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary-600">
            {formatCurrency(product.price)}
          </span>
          {/* <button
            onClick={() => onAddToCart(product)}
            className="flex items-center px-3 py-2 space-x-1 text-white transition-colors rounded-md bg-primary-600 hover:bg-primary-700"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button> */}
        </div>
      </div>
    </div>
  );
}

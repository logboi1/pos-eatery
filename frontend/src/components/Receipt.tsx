import React, { useEffect } from "react";
import { X } from "lucide-react";
import { CartItem } from "../types";
import { formatCurrency, formatTime } from "../lib";

interface ReceiptProps {
  items: CartItem[];
  total: number;
  saleId: number;
  timestamp: string;
  onClose: () => void;
  autoPrint?: boolean;
}

export function Receipt({
  items,
  total,
  saleId,
  timestamp,
  onClose,
  autoPrint = true,
}: ReceiptProps) {
  useEffect(() => {
    if (autoPrint) {
      // Auto-print after a short delay
      const timer = setTimeout(() => {
        window.print();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Receipt</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <div className="receipt-content font-mono text-sm">
            <div className="text-center mb-4">
              <h1 className="font-bold text-lg">Eatery POS</h1>
              <p className="text-gray-600">Receipt</p>
              <div className="border-t border-dashed border-gray-400 my-2"></div>
            </div>

            <div className="mb-4">
              <p>Sale #: {saleId}</p>
              <p>Date: {formatTime(timestamp)}</p>
              <div className="border-t border-dashed border-gray-400 my-2"></div>
            </div>

            <div className="space-y-1 mb-4">
              <div className="flex justify-between font-semibold border-b pb-1">
                <span>Item</span>
                <span>Qty</span>
                <span>Amount</span>
              </div>

              {items.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex justify-between">
                    <span className="flex-1 pr-2">{item.name}</span>
                    <span className="w-8 text-center">x{item.quantity}</span>
                    <span className="w-16 text-right">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 ml-2">
                    {formatCurrency(item.price)} each
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-gray-400 my-2"></div>

            <div className="flex justify-between font-bold text-lg mb-4">
              <span>Total:</span>
              <span>{formatCurrency(total)}</span>
            </div>

            <div className="text-center text-sm text-gray-600">
              <p>Thank you for your purchase!</p>
              <p>Please come again</p>
            </div>
          </div>

          <div className="flex space-x-2 mt-4">
            <button
              onClick={() => window.print()}
              className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors"
            >
              Print Receipt
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

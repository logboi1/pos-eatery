import React from "react";
import { FileText, TrendingUp, Calendar, DollarSign } from "lucide-react";
import { LoadingSpinner } from "../components";
import { useApi } from "../hooks";
import { api, formatCurrency, formatTime } from "../lib";
import { DailyReport } from "../types";

export function ReportsPage() {
  const {
    data: report,
    loading,
    error,
  } = useApi<DailyReport>(api.reports.today);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" text="Loading reports..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">Error loading reports: {error}</p>
      </div>
    );
  }

  const sales = report?.sales || [];
  const dailyTotal = report?.dailyTotal || 0;
  const salesCount = sales.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <FileText className="w-8 h-8 text-primary-600" />
        <h1 className="text-2xl font-bold text-gray-900">Today's Reports</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3">
            <DollarSign className="w-8 h-8 text-success-600" />
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Sales</h3>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(dailyTotal)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-8 h-8 text-primary-600" />
            <div>
              <h3 className="text-sm font-medium text-gray-600">
                Transactions
              </h3>
              <p className="text-2xl font-bold text-gray-900">{salesCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center space-x-3">
            <Calendar className="w-8 h-8 text-gray-600" />
            <div>
              <h3 className="text-sm font-medium text-gray-600">
                Average Sale
              </h3>
              <p className="text-2xl font-bold text-gray-900">
                {salesCount > 0
                  ? formatCurrency(dailyTotal / salesCount)
                  : formatCurrency(0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sales List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Recent Sales</h2>
        </div>

        {sales.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No sales today
            </h3>
            <p className="text-gray-600">
              Sales will appear here as they are completed
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {sales.map((sale) => (
              <div
                key={sale.id}
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900">
                    Sale #{sale.id}
                  </span>
                  <span className="text-lg font-bold text-success-600">
                    {formatCurrency(sale.total)}
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-2">
                  {formatTime(sale.created_at)}
                </p>

                {sale.items && sale.items.length > 0 && (
                  <div className="text-sm text-gray-700">
                    <p className="font-medium mb-1">Items:</p>
                    <div className="space-y-1">
                      {sale.items.map((item, index) => (
                        <div key={index} className="flex justify-between">
                          <span>
                            {item.product_name} x{item.quantity}
                          </span>
                          <span>
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

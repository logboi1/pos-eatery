import React from "react";
import { NavLink } from "react-router-dom";
import {
  Store,
  ShoppingCart,
  FileText,
  Package,
  Users,
  LogOut,
} from "lucide-react";
import { useAuth } from "../hooks";

export function Navigation() {
  const { user, logout } = useAuth();

  const navItems = [
    { to: "/", icon: Package, label: "Products" },
    { to: "/checkout", icon: ShoppingCart, label: "Checkout" },
    { to: "/reports", icon: FileText, label: "Reports" },
  ];

  if (user?.role === "admin") {
    navItems.push({ to: "/admin", icon: Users, label: "Admin" });
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <Store className="w-8 h-8 text-primary-600" />
            <h1 className="text-xl font-bold text-gray-900">Eatery POS</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex space-x-4">
              {navItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors
                     ${
                       isActive
                         ? "bg-primary-100 text-primary-700"
                         : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                     }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>

            <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user?.username}</p>
                <p className="text-gray-600 capitalize">{user?.role}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

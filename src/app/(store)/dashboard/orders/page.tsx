
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  Package,
  CalendarDays,
  ArrowRight,
  ShoppingBag,
  Search,
  Loader2,
  CreditCard,
} from "lucide-react";

interface OrderItem {
  id: string;
  productName: string;
  variantSku: string;
  productImage: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: string;
  discountAmount: string;
  shippingAmount: string;
  taxAmount: string;
  totalAmount: string;
  currency: string;
  createdAt: string;
  items: OrderItem[];
}

const filters = [
  "ALL",
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const statusStyles: Record<string, string> = {
  PENDING: "bg-yellow-50 text-yellow-700",
  PROCESSING: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-indigo-50 text-indigo-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
};

const paymentStyles: Record<string, string> = {
  PAID: "bg-green-50 text-green-700",
  PENDING: "bg-yellow-50 text-yellow-700",
  FAILED: "bg-red-50 text-red-700",
  REFUNDED: "bg-purple-50 text-purple-700",
};

const formatPrice = (amount: string | number) => {
  return Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status: string) => {
  return status.charAt(0) + status.slice(1).toLowerCase();
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch logged-in user's orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/orders/my-orders`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch orders");
        }

        const data = await response.json();

        // Supports both direct array and wrapped API responses
        const orderData = Array.isArray(data)
          ? data
          : data.data || data.orders || [];

        setOrders(orderData);
      } catch (err) {
        console.error("Fetch orders error:", err);
        setError("Unable to load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Filter and search orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        activeFilter === "ALL" || order.status === activeFilter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        order.orderNumber.toLowerCase().includes(searchText) ||
        order.items.some((item) =>
          item.productName.toLowerCase().includes(searchText)
        );

      return matchesFilter && matchesSearch;
    });
  }, [orders, activeFilter, search]);

  // Statistics
  const deliveredCount = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  const inProgressCount = orders.filter((order) =>
    ["PROCESSING", "SHIPPED"].includes(order.status)
  ).length;

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Track and manage all your purchases.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Orders</p>
            <Package size={21} className="text-pink-500" />
          </div>
          <p className="mt-3 text-3xl font-bold">{orders.length}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Delivered</p>
            <ShoppingBag size={21} className="text-green-500" />
          </div>
          <p className="mt-3 text-3xl font-bold">{deliveredCount}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">In Progress</p>
            <Package size={21} className="text-blue-500" />
          </div>
          <p className="mt-3 text-3xl font-bold">{inProgressCount}</p>
        </div>

      </div>

      {/* Orders Section */}
      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="border-b p-5">
          <h2 className="font-semibold text-gray-900">
            All Orders
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            You have {orders.length} orders in total.
          </p>

          {/* Search */}
          <div className="relative mt-5">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search by order number or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-pink-500"
            />
          </div>

          {/* Filters */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeFilter === filter
                    ? "bg-pink-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {filter === "ALL"
                  ? "All Orders"
                  : formatStatus(filter)}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center py-16">
            <Loader2 className="animate-spin text-pink-600" size={32} />
            <p className="mt-3 text-sm text-gray-500">
              Loading your orders...
            </p>
          </div>
        ) : error ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 text-sm font-semibold text-pink-600"
            >
              Try Again
            </button>
          </div>
        ) : (

          /* Order List */
          <div className="divide-y">

            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (

                <div
                  key={order.id}
                  className="p-5 transition hover:bg-gray-50"
                >

                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <div>
                      <p className="font-semibold text-gray-900">
                        Order #{order.orderNumber}
                      </p>

                      <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <CalendarDays size={14} />
                        {formatDate(order.createdAt)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[order.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatStatus(order.status)}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          paymentStyles[order.paymentStatus] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        Payment: {formatStatus(order.paymentStatus)}
                      </span>
                    </div>

                  </div>

                  {/* Products */}
                  <div className="mt-5 space-y-4">

                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3"
                      >

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                            {item.productImage && (
                              <Image
                                src={item.productImage}
                                alt={item.productName}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-800">
                              {item.productName}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              SKU: {item.variantSku}
                            </p>

                            <p className="text-xs text-gray-500">
                              Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                            </p>
                          </div>

                        </div>

                        <p className="shrink-0 text-sm font-medium text-gray-700">
                          {formatPrice(item.totalPrice)}
                        </p>

                      </div>
                    ))}

                  </div>

                  {/* Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">

                    <div>
                      <p className="text-xs text-gray-500">
                        Total Amount
                      </p>

                      <p className="text-lg font-bold text-gray-900">
                        {formatPrice(order.totalAmount)}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                        <CreditCard size={13} />
                        {order.paymentMethod}
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/orders/${order.id}`}
                      className="flex items-center gap-2 rounded-lg border border-pink-600 px-4 py-2 text-sm font-semibold text-pink-600 transition hover:bg-pink-600 hover:text-white"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>

                  </div>

                </div>

              ))
            ) : (

              /* Empty State */
              <div className="flex flex-col items-center px-5 py-14 text-center">
                <ShoppingBag size={40} className="text-gray-300" />

                <h3 className="mt-4 font-semibold text-gray-800">
                  No orders found
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Try changing your search or selected filter.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("ALL");
                  }}
                  className="mt-4 text-sm font-semibold text-pink-600"
                >
                  Clear Filters
                </button>
              </div>

            )}

          </div>
        )}

      </div>
    </div>
  );
}

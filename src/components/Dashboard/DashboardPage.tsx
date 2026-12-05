"use client";
import Link from "next/link";
import {
  Package,
  Clock,
  CheckCircle,
  Heart,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";


function getDashboardData() {

  const headers = {
    Cookie: cookieStore.toString(),
  };

//   const [profileRes, ordersRes, wishlistRes] = await Promise.all([
//     fetch(`${API_URL}/api/users/me`, {
//       headers,
//       cache: "no-store",
//     }),

//     fetch(`${API_URL}/api/storefront/orders`, {
//       headers,
//       cache: "no-store",
//     }),

//     fetch(`${API_URL}/api/storefront/wishlist`, {
//       headers,
//       cache: "no-store",
//     }),
//   ]);

//   if (!profileRes.ok || !ordersRes.ok || !wishlistRes.ok) {
//     throw new Error("Failed to fetch dashboard data");
//   }

//   const [profile, orders, wishlist] = await Promise.all([
//     profileRes.json(),
//     ordersRes.json(),
//     wishlistRes.json(),
//   ]);

const dashboardData = {
  profile: {
    data: {
      id: "user_101",
      firstName: "Swapnil",
      lastName: "Solanki",
      email: "swapnil@example.com",
      phone: "9876543210",
    },
  },

  orders: {
    data: [
      {
        id: "order_101",
        orderNumber: "VB1024",
        orderStatus: "DELIVERED",
        paymentStatus: "PAID",
        totalAmount: 1299,
        createdAt: "2026-11-25T10:30:00.000Z",
      },
      {
        id: "order_102",
        orderNumber: "VB1025",
        orderStatus: "PROCESSING",
        paymentStatus: "PAID",
        totalAmount: 899,
        createdAt: "2026-11-27T12:45:00.000Z",
      },
      {
        id: "order_103",
        orderNumber: "VB1026",
        orderStatus: "SHIPPED",
        paymentStatus: "PAID",
        totalAmount: 1599,
        createdAt: "2026-11-28T09:15:00.000Z",
      },
      {
        id: "order_104",
        orderNumber: "VB1027",
        orderStatus: "CANCELLED",
        paymentStatus: "FAILED",
        totalAmount: 699,
        createdAt: "2026-11-29T14:20:00.000Z",
      },
      {
        id: "order_105",
        orderNumber: "VB1028",
        orderStatus: "DELIVERED",
        paymentStatus: "PAID",
        totalAmount: 2199,
        createdAt: "2026-11-30T16:10:00.000Z",
      },
    ],
  },

  wishlist: {
    data: [
      {
        id: "wish_101",
        productId: "product_101",
        productName: "Pink Cotton T-Shirt",
      },
      {
        id: "wish_102",
        productId: "product_102",
        productName: "Kids Denim Jeans",
      },
      {
        id: "wish_103",
        productId: "product_103",
        productName: "Printed Kids Hoodie",
      },
    ],
  },
};

  return dashboardData
}

export default  function DashboardPage() {
  const { profile, orders, wishlist } =  getDashboardData();

  const orderList = orders.data || [];
  const wishlistCount = wishlist.data?.length || 0;

  const totalOrders = orderList.length;

  const pendingOrders = orderList.filter(
    (order: any) =>
      !["DELIVERED", "CANCELLED"].includes(order.orderStatus)
  ).length;

  const deliveredOrders = orderList.filter(
    (order: any) => order.orderStatus === "DELIVERED"
  ).length;

  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: Package,
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: Clock,
    },
    {
      label: "Delivered",
      value: deliveredOrders,
      icon: CheckCircle,
    },
    {
      label: "Wishlist Items",
      value: wishlistCount,
      icon: Heart,
    },
  ];

  return (
    <div className="space-y-8">

      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Hello, {profile.data?.firstName || "Customer"} 👋
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here's what's happening with your account.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {stat.label}
                </p>

                <Icon className="text-pink-500" size={21} />
              </div>

              <p className="mt-3 text-3xl font-bold text-gray-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <section className="rounded-xl border bg-white">

        <div className="flex items-center justify-between border-b p-5">
          <h3 className="font-semibold text-gray-900">
            Recent Orders
          </h3>

          <Link
            href="/dashboard/orders"
            className="flex items-center gap-1 text-sm font-medium text-pink-600"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {orderList.length > 0 ? (
          <div className="divide-y">
            {orderList.slice(0, 5).map((order: any) => (
              <Link
                key={order.id}
                href={`/dashboard/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-3 p-5 transition hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    Order #{order.orderNumber || order.id}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ₹{order.totalAmount}
                  </p>

                  <span className="mt-1 inline-block text-xs font-medium text-pink-600">
                    {order.orderStatus}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center py-12 text-center">
            <ShoppingBag size={36} className="text-gray-300" />

            <p className="mt-3 font-medium text-gray-800">
              No orders yet
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Start shopping to see your orders here.
            </p>

            <Link
              href="/"
              className="mt-4 rounded-lg bg-pink-600 px-5 py-2 text-sm font-medium text-white hover:bg-pink-700"
            >
              Start Shopping
            </Link>
          </div>
        )}

      </section>

    </div>
  );
}

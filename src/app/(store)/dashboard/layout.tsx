
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  UserRound,
  MapPin,
  Heart,
  LogOut,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

const navigation = [
  {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Orders",
    href: "/dashboard/orders",
    icon: Package,
  },
  {
    name: "My Profile",
    href: "/dashboard/profile",
    icon: UserRound,
  },
  {
    name: "My Addresses",
    href: "/dashboard/addresses",
    icon: MapPin,
  },
  // {
  //   name: "My Wishlist",
  //   href: "/dashboard/wishlist",
  //   icon: Heart,
  // },
];

async function checkAuthentication() {
  const cookieStore = await cookies();

  const cookieHeader = cookieStore.toString();

  //   if (!cookieHeader) {
  //     redirect("/login");
  //   }

const res = await fetch(`${API_URL}/api/storefront/orders/115cae4a-854f-439c-821a-e3cf89d2227e`, {
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieStore.toString(),
      }
    })
// console.log(`${API_URL}/api/storefront/orders/my-orders`)
    // if (!res.ok) {
    //   console.error('Orders fetch failed:', res.status, await res.text())
    //   return []
    // }

    const json = await res.json()

}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await checkAuthentication();

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r bg-white lg:block">

        <div className="flex h-20 items-center border-b px-8">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight"
          >
            viboo<span className="text-pink-500">.</span>
          </Link>
        </div>

        <div className="p-5">

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Account
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-600 transition hover:bg-pink-50 hover:text-pink-600"
                >
                  <Icon size={19} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 border-t pt-5">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              <LogOut size={19} />
              Back to Store
            </Link>
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen pb-24 lg:ml-64 lg:pb-0">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-5 lg:h-20 lg:px-10">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              My Account
            </h1>
            <p className="hidden text-xs text-gray-500 sm:block">
              Manage your Viboo account
            </p>
          </div>

          <Link
            href="/"
            className="text-sm font-medium text-pink-600 hover:text-pink-700"
          >
            Continue Shopping
          </Link>
        </header>

        {/* Page Content */}
        <div className="mx-auto max-w-7xl p-5 lg:p-10">
          {children}
        </div>

      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 z-40 w-full border-t bg-white lg:hidden">
        <div className="grid grid-cols-5">

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center gap-1 px-1 py-3 text-gray-500 transition hover:text-pink-600"
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">
                  {item.name === "Overview"
                    ? "Home"
                    : item.name === "My Orders"
                      ? "Orders"
                      : item.name === "My Profile"
                        ? "Profile"
                        : item.name === "My Addresses"
                          ? "Address"
                          : "Wishlist"}
                </span>
              </Link>
            );
          })}

        </div>
      </nav>

    </div>
  );
}

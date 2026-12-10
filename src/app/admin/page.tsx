
import Link from "next/link";
import {
  Tags,
  FolderTree,
  Package,
  Layers3,
  Users,
  ShoppingCart,
  ArrowUpRight,
  Settings2,
} from "lucide-react";

export default function Page() {
  const resources = [
    {
      name: "Brand",
      description: "Manage product brands and their details.",
      redirectionLink: "/admin/brand",
      icon: Tags,
      color: "bg-blue-50 text-blue-600",
    },
    {
      name: "Category",
      description: "Organize products into categories.",
      redirectionLink: "/admin/category",
      icon: FolderTree,
      color: "bg-purple-50 text-purple-600",
    },
    {
      name: "Product",
      description: "Create, update and manage your products.",
      redirectionLink: "/admin/products",
      icon: Package,
      color: "bg-pink-50 text-pink-600",
    },
    {
      name: "Product Variants",
      description: "Manage product sizes, options and variants.",
      redirectionLink: "/admin/product-varient",
      icon: Layers3,
      color: "bg-orange-50 text-orange-600",
    },
    {
      name: "Users",
      description: "View and manage registered customers.",
      redirectionLink: "/admin/users",
      icon: Users,
      color: "bg-green-50 text-green-600",
    },
    {
      name: "Orders",
      description: "Track orders and manage order statuses.",
      redirectionLink: "/admin/orders",
      icon: ShoppingCart,
      color: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
              <Settings2 size={16} />
              <span>Administration</span>
              <span>/</span>
              <span className="text-gray-900">Resources</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Resource Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your store resources from one central location.
            </p>
          </div>

          <div className="rounded-xl border bg-white px-4 py-3 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Total Resources
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {resources.length}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {resources.map((resource) => {
            const Icon = resource.icon;

            return (
              <Link
                key={resource.name}
                href={resource.redirectionLink}
                className="group relative rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${resource.color}`}
                  >
                    <Icon size={24} />
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-gray-400 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-pink-600"
                  />
                </div>

                <div className="mt-6">
                  <h2 className="text-lg font-semibold text-gray-900 transition-colors group-hover:text-pink-600">
                    {resource.name}
                  </h2>

                  <p className="mt-2 min-h-10 text-sm leading-6 text-gray-500">
                    {resource.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-pink-600">
                  Manage Resource
                  <ArrowUpRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

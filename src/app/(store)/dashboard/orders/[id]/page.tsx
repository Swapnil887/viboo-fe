
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL!;

interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  productName: string;
  variantSku: string;
  productImage: string | null;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
  createdAt: string;
}

interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  subtotal: string;
  discountAmount: string;
  shippingAmount: string;
  taxAmount: string;
  totalAmount: string;
  currency: string;
  shippingFirstName: string;
  shippingLastName: string;
  shippingPhone: string;
  shippingAddress1: string;
  shippingAddress2: string | null;
  shippingLandmark: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

const statusStyles: Record<string, string> = {
  DELIVERED: "bg-green-50 text-green-700",
  PROCESSING: "bg-yellow-50 text-yellow-700",
  SHIPPED: "bg-blue-50 text-blue-700",
  CANCELLED: "bg-red-50 text-red-700",
  PENDING: "bg-gray-100 text-gray-700",
};

const paymentStyles: Record<string, string> = {
  PAID: "bg-green-50 text-green-700",
  PENDING: "bg-yellow-50 text-yellow-700",
  FAILED: "bg-red-50 text-red-700",
  REFUNDED: "bg-blue-50 text-blue-700",
};

const statusSteps = [
  {
    status: "PENDING",
    label: "Order Placed",
    description: "Your order has been placed successfully.",
  },
  {
    status: "PROCESSING",
    label: "Processing",
    description: "Your order is being prepared.",
  },
  {
    status: "SHIPPED",
    label: "Shipped",
    description: "Your order is on its way.",
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    description: "Your order has been delivered.",
  },
];

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(value: string | number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

async function getOrder(orderId: string): Promise<Order | null> {
  const cookieStore = await cookies();

  const response = await fetch(
    `${API_URL}/api/storefront/orders/${orderId}`,
    {
      headers: {
        Cookie: cookieStore.toString(),
      },
      cache: "no-store",
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to fetch order");
  }

  const result = await response.json();

  if (!result.success || !result.data?.order) {
    return null;
  }

  return result.data.order;
}

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await getOrder(id);

  if (!order) {
    notFound();
  }

  const isCancelled = order.status === "CANCELLED";

  const currentStep = statusSteps.findIndex(
    (step) => step.status === order.status
  );

  const currency = order.currency || "INR";

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-pink-600"
      >
        <ArrowLeft size={17} />
        Back to Orders
      </Link>

      {/* Order Header */}
      <div className="rounded-xl border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Order Details
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Order #{order.orderNumber}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              statusStyles[order.status] || statusStyles.PENDING
            }`}
          >
            {formatStatus(order.status)}
          </span>
        </div>
      </div>

      {/* Order Tracking */}
      <section className="rounded-xl border bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Order Tracking
        </h2>

        {isCancelled ? (
          <div className="mt-5 flex items-center gap-3 rounded-lg bg-red-50 p-4">
            <XCircle className="text-red-600" size={25} />

            <div>
              <p className="font-semibold text-red-700">
                Order Cancelled
              </p>

              <p className="text-sm text-red-600">
                This order has been cancelled.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {statusSteps.map((step, index) => {
              const completed =
                currentStep >= 0 && index <= currentStep;

              return (
                <div
                  key={step.status}
                  className="relative flex gap-4"
                >
                  {index !== statusSteps.length - 1 && (
                    <div
                      className={`absolute left-[11px] top-7 h-full w-0.5 ${
                        completed && index < currentStep
                          ? "bg-green-500"
                          : "bg-gray-200"
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? "bg-green-500 text-white"
                        : "bg-gray-200 text-gray-400"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle size={15} />
                    ) : (
                      <Clock size={14} />
                    )}
                  </div>

                  <div className="flex-1 pb-2">
                    <p
                      className={`text-sm font-semibold ${
                        completed
                          ? "text-gray-900"
                          : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {step.description}
                    </p>

                    {index === 0 && (
                      <p className="mt-1 text-xs text-gray-400">
                        {formatDate(order.createdAt)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Ordered Products */}
      <section className="rounded-xl border bg-white">
        <div className="border-b p-5">
          <h2 className="font-semibold text-gray-900">
            Ordered Products ({order.items.length})
          </h2>
        </div>

        <div className="divide-y">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-4 p-5"
            >
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                {item.productImage ? (
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package size={28} className="text-gray-400" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-900">
                  {item.productName}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  SKU: {item.variantSku}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Qty: {item.quantity}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Unit Price: {formatPrice(item.unitPrice, currency)}
                </p>
              </div>

              <p className="font-semibold text-gray-900">
                {formatPrice(item.totalPrice, currency)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Address and Payment */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Shipping Address */}
        <section className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-2">
            <MapPin size={19} className="text-pink-600" />

            <h2 className="font-semibold text-gray-900">
              Shipping Address
            </h2>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <p className="font-semibold">
              {order.shippingFirstName} {order.shippingLastName}
            </p>

            <p className="text-gray-600">
              {order.shippingAddress1}
            </p>

            {order.shippingAddress2 && (
              <p className="text-gray-600">
                {order.shippingAddress2}
              </p>
            )}

            {order.shippingLandmark && (
              <p className="text-gray-600">
                Landmark: {order.shippingLandmark}
              </p>
            )}

            <p className="text-gray-600">
              {order.shippingCity}, {order.shippingState} -{" "}
              {order.shippingPostalCode}
            </p>

            <p className="text-gray-600">
              {order.shippingCountry}
            </p>

            <p className="pt-2 text-gray-600">
              Phone: {order.shippingPhone}
            </p>
          </div>
        </section>

        {/* Payment Details */}
        <section className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-2">
            <CreditCard size={19} className="text-pink-600" />

            <h2 className="font-semibold text-gray-900">
              Payment Details
            </h2>
          </div>

          <div className="mt-4 space-y-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Payment Method</span>

              <span className="font-medium">
                {order.paymentMethod}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Payment Status</span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  paymentStyles[order.paymentStatus] ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {formatStatus(order.paymentStatus)}
              </span>
            </div>

            {order.razorpayOrderId && (
              <div className="flex justify-between gap-3">
                <span className="shrink-0 text-gray-500">
                  Razorpay Order ID
                </span>

                <span className="break-all text-right text-xs">
                  {order.razorpayOrderId}
                </span>
              </div>
            )}

            {order.razorpayPaymentId && (
              <div className="flex justify-between gap-3">
                <span className="shrink-0 text-gray-500">
                  Payment ID
                </span>

                <span className="break-all text-right text-xs">
                  {order.razorpayPaymentId}
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Price Summary */}
      <section className="rounded-xl border bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-gray-900">
          Price Summary
        </h2>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>

            <span>
              {formatPrice(order.subtotal, currency)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">
              Shipping Charges
            </span>

            <span>
              {formatPrice(order.shippingAmount, currency)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Discount</span>

            <span className="text-green-600">
              -{formatPrice(order.discountAmount, currency)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Tax</span>

            <span>
              {formatPrice(order.taxAmount, currency)}
            </span>
          </div>

          <div className="flex justify-between border-t pt-4">
            <span className="font-bold text-gray-900">
              Total Amount
            </span>

            <span className="text-xl font-bold text-gray-900">
              {formatPrice(order.totalAmount, currency)}
            </span>
          </div>
        </div>
      </section>

      {/* Continue Shopping */}
      <div className="flex justify-center">
        <Link
          href="/"
          className="rounded-lg bg-pink-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-pink-700"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

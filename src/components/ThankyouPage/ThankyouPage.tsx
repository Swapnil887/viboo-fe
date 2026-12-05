
import Link from "next/link";

import {
  CheckCircle2,
  Package,
  MapPin,
  ShoppingBag,
  ArrowRight,
  Truck,
  ShieldCheck,
  Clock,
} from "lucide-react";

// Types

export interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  productName: string;
  variantSku: string;
  productImage: string | null;
  quantity: number;
  unitPrice: string | number;
  totalPrice: string | number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;

  status: string;
  paymentStatus: string;
  paymentMethod: string;

  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;

  subtotal: string | number;
  discountAmount: string | number;
  shippingAmount: string | number;
  taxAmount: string | number;
  totalAmount: string | number;
  currency: string;

  shippingFirstName: string;
  shippingLastName: string | null;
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

interface ThankYouPageProps {
  order: Order;
}

// Helpers

const money = (
  amount: string | number,
  currency = "INR"
) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

// Component

export default function ThankYouPage({
  order,
}: ThankYouPageProps) {
  const isPaid = order.paymentStatus === "PAID";
  const isPending = order.paymentStatus === "PENDING";
  const isFailed = order.paymentStatus === "FAILED";

  const isCOD = order.paymentMethod === "COD";

  const isConfirmed = [
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
  ].includes(order.status);

  const isCancelled = order.status === "CANCELLED";

  const customerName = [
    order.shippingFirstName,
    order.shippingLastName,
  ]
    .filter(Boolean)
    .join(" ");

  const shippingAddress = [
    order.shippingAddress1,
    order.shippingAddress2,
    order.shippingLandmark,
    order.shippingCity,
    order.shippingState,
    order.shippingPostalCode,
    order.shippingCountry,
  ]
    .filter(Boolean)
    .join(", ");

  const title = isCancelled
    ? "Your order was cancelled"
    : isCOD || isPaid
      ? "Yay! Your order is confirmed!"
      : isPending
        ? "Your order is being processed"
        : "Payment failed";

  const description = isCancelled
    ? "This order has been cancelled."
    : isCOD
      ? "Thank you for shopping with Viboo! Your order has been placed successfully. You can pay when your order is delivered."
      : isPaid
        ? "Thank you for shopping with Viboo! We've received your payment and are getting your little one's goodies ready."
        : isPending
          ? "Your order has been created. We're waiting for payment confirmation."
          : isFailed
            ? "We couldn't confirm your payment. Please contact our support team for assistance."
            : "Your payment has been refunded.";

  const showSuccess = isCOD || isPaid;

  return (
    <main className="min-h-screen bg-[#fafaf8] px-4 py-10 sm:py-14">
      <div className="max-w-4xl mx-auto">

        {/* Brand */}
        <div className="text-center mb-10">
          <Link
            href="/"
            className="text-3xl font-extrabold tracking-tight text-gray-900"
          >
            viboo<span className="text-emerald-600">.</span>
          </Link>

          <p className="text-sm text-gray-500 mt-2">
            Little things, big happiness!
          </p>
        </div>

        {/* Order Confirmation */}
        <section className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden">

          <div className="px-6 py-10 sm:py-12 text-center">

            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                showSuccess
                  ? "bg-emerald-50"
                  : isPending
                    ? "bg-amber-50"
                    : "bg-red-50"
              }`}
            >
              {showSuccess ? (
                <CheckCircle2 className="w-11 h-11 text-emerald-600" />
              ) : isPending ? (
                <Clock className="w-11 h-11 text-amber-500" />
              ) : (
                <Package className="w-11 h-11 text-red-500" />
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              {title}
            </h1>

            <p className="text-gray-500 mt-3 max-w-lg mx-auto leading-relaxed">
              {description}
            </p>

            {/* Order Information */}
            <div className="inline-flex flex-wrap items-center justify-center gap-5 mt-6 bg-gray-50 px-5 py-3 rounded-xl">

              <div className="text-left">
                <p className="text-xs text-gray-500">
                  Order Number
                </p>
                <p className="font-bold text-gray-900">
                  #{order.orderNumber}
                </p>
              </div>

              <div className="w-px h-8 bg-gray-200" />

              <div className="text-left">
                <p className="text-xs text-gray-500">
                  Order Date
                </p>
                <p className="font-semibold text-gray-900 text-sm">
                  {formatDate(order.createdAt)}
                </p>
              </div>

            </div>
          </div>

          {/* Order Progress */}
          <div className="border-t border-gray-100 px-6 py-6 sm:px-10">

            <div className="grid grid-cols-3 gap-3 text-center">

              {/* Placed */}
              <div>
                <div className="w-10 h-10 rounded-full bg-emerald-50 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>

                <p className="text-xs sm:text-sm font-semibold mt-2 text-gray-800">
                  Order placed
                </p>
              </div>

              {/* Processing */}
              <div>
                <div
                  className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center ${
                    isConfirmed
                      ? "bg-emerald-50"
                      : "bg-gray-100"
                  }`}
                >
                  <Package
                    className={`w-5 h-5 ${
                      isConfirmed
                        ? "text-emerald-600"
                        : "text-gray-400"
                    }`}
                  />
                </div>

                <p className="text-xs sm:text-sm font-semibold mt-2 text-gray-800">
                  Processing
                </p>
              </div>

              {/* Delivered */}
              <div>
                <div className="w-10 h-10 rounded-full bg-gray-100 mx-auto flex items-center justify-center">
                  <Truck className="w-5 h-5 text-gray-400" />
                </div>

                <p className="text-xs sm:text-sm font-semibold mt-2 text-gray-500">
                  Delivered
                </p>
              </div>

            </div>

            {isCancelled && (
              <p className="text-center text-sm text-red-600 mt-5">
                This order has been cancelled.
              </p>
            )}

          </div>
        </section>

        {/* Order Summary */}
        <section className="bg-white rounded-[24px] border border-gray-100 shadow-sm mt-6 p-6 sm:p-8">

          <div className="flex items-center gap-3 mb-6">
            <ShoppingBag className="w-5 h-5 text-gray-700" />

            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>
          </div>

          <div className="space-y-5">

            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4"
              >
                {/* Product Image */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-50 overflow-hidden shrink-0">

                  {item.productImage ? (
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-7 h-7 text-gray-300" />
                    </div>
                  )}

                </div>

                {/* Product Information */}
                <div className="flex-1 min-w-0">

                  <h3 className="font-semibold text-gray-900">
                    {item.productName}
                  </h3>

                  <p className="text-sm text-gray-500 mt-1">
                    SKU: {item.variantSku}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Qty: {item.quantity}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    {money(item.unitPrice, order.currency)} each
                  </p>

                </div>

                {/* Item Total */}
                <p className="font-semibold text-gray-900 text-sm sm:text-base whitespace-nowrap">
                  {money(item.totalPrice, order.currency)}
                </p>

              </div>
            ))}

          </div>

          {/* Price Breakdown */}
          <div className="border-t border-gray-100 mt-7 pt-5 space-y-3">

            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>{money(order.subtotal, order.currency)}</span>
            </div>

            <div className="flex justify-between text-sm text-gray-500">
              <span>Discount</span>
              <span className="text-emerald-600">
                -{money(order.discountAmount, order.currency)}
              </span>
            </div>

            <div className="flex justify-between text-sm text-gray-500">
              <span>Shipping</span>
              <span>{money(order.shippingAmount, order.currency)}</span>
            </div>

            <div className="flex justify-between text-sm text-gray-500">
              <span>Tax</span>
              <span>{money(order.taxAmount, order.currency)}</span>
            </div>

            <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
              <span className="font-bold text-gray-900">
                Total Amount
              </span>

              <span className="text-xl font-extrabold text-gray-900">
                {money(order.totalAmount, order.currency)}
              </span>
            </div>

          </div>
        </section>

        {/* Delivery Details */}
        <section className="bg-white rounded-[24px] border border-gray-100 shadow-sm mt-6 p-6 sm:p-8">

          <div className="flex items-center gap-3 mb-5">
            <MapPin className="w-5 h-5 text-gray-700" />

            <h2 className="text-xl font-bold text-gray-900">
              Delivery Details
            </h2>
          </div>

          <div className="bg-gray-50 rounded-2xl p-5">

            <p className="font-semibold text-gray-900">
              {customerName}
            </p>

            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              {shippingAddress}
            </p>

            <p className="text-sm text-gray-500 mt-2">
              Phone: {order.shippingPhone}
            </p>

          </div>
        </section>

        {/* Payment Details */}
        <section className="bg-white rounded-[24px] border border-gray-100 shadow-sm mt-6 p-6 sm:p-8">

          <div className="flex items-center gap-3 mb-5">
            <ShieldCheck className="w-5 h-5 text-gray-700" />

            <h2 className="text-xl font-bold text-gray-900">
              Payment Details
            </h2>
          </div>

          <div className="flex justify-between items-center py-3 border-b border-gray-100">

            <span className="text-sm text-gray-500">
              Payment Method
            </span>

            <span className="font-medium text-gray-900">
              {isCOD ? "Cash on Delivery" : "Online Payment"}
            </span>

          </div>

          <div className="flex justify-between items-center py-3 border-b border-gray-100">

            <span className="text-sm text-gray-500">
              Payment Status
            </span>

            <span
              className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                isPaid
                  ? "bg-emerald-50 text-emerald-700"
                  : isPending
                    ? "bg-amber-50 text-amber-700"
                    : isFailed
                      ? "bg-red-50 text-red-700"
                      : "bg-gray-100 text-gray-700"
              }`}
            >
              {order.paymentStatus}
            </span>

          </div>

          {order.razorpayPaymentId && (
            <div className="flex justify-between items-center gap-4 py-3">
              <span className="text-sm text-gray-500">
                Payment ID
              </span>

              <span className="text-sm font-medium text-gray-900 break-all text-right">
                {order.razorpayPaymentId}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center py-3">

            <span className="text-sm text-gray-500">
              Order Status
            </span>

            <span className="text-sm font-semibold text-gray-900">
              {order.status}
            </span>

          </div>

        </section>

        {/* Footer Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">

          <Link
            href="/"
            className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-7 py-4 rounded-xl font-semibold transition"
          >
            <ShoppingBag className="w-4 h-4" />

            Continue Shopping

            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/account/orders"
            className="flex items-center justify-center px-7 py-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 font-semibold transition"
          >
            View My Orders
          </Link>

        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Thank you for choosing Viboo. Happy shopping!
        </p>

      </div>
    </main>
  );
}

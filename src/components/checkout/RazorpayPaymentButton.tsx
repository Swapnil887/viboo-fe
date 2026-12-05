"use client";

import { useState } from "react";
import { loadRazorpay } from "@/lib/razorpay";
import type { RazorpayPaymentResponse } from "@/lib/razorpay";

interface Customer {
  name?: string;
  email?: string;
  phone?: string;
}

interface RazorpayPaymentButtonProps {
  orderId: string;
  customer?: Customer;
}

const RazorpayPaymentButton = ({
  orderId,
  customer,
}: RazorpayPaymentButtonProps) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    try {
      setLoading(true);

      const isLoaded = await loadRazorpay();

      if (!isLoaded) {
        throw new Error("Unable to load Razorpay");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payments/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ orderId }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to create payment");
      }

      const paymentData = result.data;

      const options = {
        key: "rzp_test_U65c4gQ4eoY5rK",
        amount: 50000,
        currency: "INR",
        name: "Viboo",
        description: "Payment for your Viboo order",
        order_id: "order_U6IG0UcW8RHee7",

        prefill: {
          name: customer?.name || "swapnil",
          email: customer?.email || "",
          contact: customer?.phone || "8878988759",
        },

        theme: {
          color: "#F472B6",
        },

        handler: (paymentResponse: RazorpayPaymentResponse) => {
          console.log("Razorpay response:", paymentResponse);

          // Next step: send this response to your backend
          // for payment signature verification.
        },

        modal: {
          ondismiss: () => {
            console.log("Razorpay checkout closed");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (failureResponse) => {
        console.error("Payment failed:", failureResponse);
      });

      razorpay.open();
    } catch (error) {
      console.error("Payment error:", error);

      const message =
        error instanceof Error ? error.message : "Something went wrong";

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handlePayment}
      disabled={loading}
      className="w-full rounded-md bg-black px-6 py-3 text-white disabled:opacity-50"
    >
      {loading ? "Please wait..." : "Pay Now"}
    </button>
  );
};

export default RazorpayPaymentButton;
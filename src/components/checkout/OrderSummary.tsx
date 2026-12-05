// import { formatPrice } from "@/lib/utils";
// import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
// import { Separator } from "@base-ui/react";
// import { Loader2 } from "lucide-react";
// import { loadRazorpay } from "@/lib/razorpay";

// export default function OrderSummary({
//   totalItems,
//   subtotal,
//   placingOrder,
//   savingAddress,
//   selectedAddressId,
//   showAddressForm,
// }: {
//   totalItems: number;
//   subtotal: number;
//   placingOrder: boolean;
//   savingAddress: boolean;
//   selectedAddressId: string;
//   showAddressForm: boolean;
// }) {
    
//      const handlePlaceOrder = async () => {
//     if (!validateCart()) return;

//     if (!selectedAddressId) {
//       toast.error("Please select a delivery address");
//       return;
//     }

//     try {
//       setPlacingOrder(true);

//       const response = await fetch(
//         `${API_URL}/api/storefront/orders`,
//         {
//           method: "POST",
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             addressId: selectedAddressId,
//             paymentMethod,
//           }),
//         }
//       );

//       const result = await response.json();

//       if (!response.ok || !result.success) {
//         throw new Error(
//           result.message || "Unable to create order"
//         );
//       }

//       const order = result.data;

//       console.log("first", result, "result")

//       // if (paymentMethod === "COD") {
//       //   toast.success("Order placed successfully!");

//       //   router.push(`/orders/${order.id}`);
//       //   return;
//       // }


//       const handlePayment = async () => {
//         try {
        

//           const isLoaded = await loadRazorpay();

//           if (!isLoaded) {
//             throw new Error("Unable to load Razorpay");
//           }

//           const response = await fetch(
//             `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/payments/create-order`,
//             {
//               method: "POST",
//               headers: {
//                 "Content-Type": "application/json",
//               },
//               credentials: "include",
//               body: JSON.stringify({ orderId: order.id }),
//             }
//           );

//           const result = await response.json();

//           //           {
//           //   "success": true,
//           //   "message": "Payment order created successfully",
//           //   "data": {
//           //     "razorpayOrderId": "order_U6NSyU4l7S4wWv",
//           //     "amount": 100000,
//           //     "currency": "INR",
//           //     "razorpayKey": "rzp_test_U65c4gQ4eoY5rK",
//           //     "vibooOrderId": "b3a7bf7c-e2bf-4391-bab4-344c54925302"
//           //   }
//           // }

//           if (!response.ok || !result.success) {
//             throw new Error(result.message || "Unable to create payment");
//           }

//           const paymentData = result.data;

//           console.log("paymentData", paymentData, "paymentData")

//           const options: any = {
//             key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
//             amount: paymentData.amount,
//             currency: paymentData.currency,
//             name: "Viboo",
//             description: "Payment for your Viboo order",
//             order_id: paymentData.razorpayOrderId,

//             prefill: {
//               name: `${order.shippingFirstName} ${order.shippingLastName}`,
//               email: "ssinghsolanki@gmail.com",
//               contact: `${order.shippingPhone}`,
//             },

//             theme: {
//               color: "#F472B6",
//             },

//             handler: async (paymentResponse: RazorpayPaymentResponse) => {
//               console.log("Razorpay response:", paymentResponse);

//               // Next step: send this response to your backend
//               // for payment signature verification.

//               const response = await fetch(
//                 `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/payments/verify`,
//                 {
//                   method: "POST",
//                   headers: {
//                     "Content-Type": "application/json",
//                   },
//                   credentials: "include",
//                   body: JSON.stringify({
//                     orderId: order.id,
//                     ...paymentResponse,
//                   }),
//                 }
//               );

//               const result = await response.json();

//               console.log(result);
//             },

//             modal: {
//               ondismiss: () => {
//                 console.log("Razorpay checkout closed");
//               },
//             },
//           };

//           const razorpay = new window.Razorpay(options);

//           razorpay.on("payment.failed", (failureResponse) => {
//             console.error("Payment failed:", failureResponse);
//           });

//           razorpay.open();
//         } catch (error) {
//           console.error("Payment error:", error);

//           const message =
//             error instanceof Error ? error.message : "Something went wrong";

//           alert(message);
//         } finally {
//           setLoading(false);
//         }
//       };

//       handlePayment()

//       // Online payment:
//       // Backend should create the pending order and
//       // initiate the payment gateway.
//       //
//       // Next step: open Razorpay using the returned
//       // payment details and verify payment on backend.
//       return
//       if (result.data.payment) {
//         // Razorpay integration will go here.
//         // Do not mark the order as paid on the frontend.
//         toast.info("Order created. Payment integration is next.");
//         router.push(`/orders/${order.id}`);
//       } else {
//         throw new Error(
//           "Payment initialization was not returned by the server"
//         );
//       }
//     } catch (error) {
//       console.error("Order creation error:", error);

//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "Unable to place order"
//       );
//     } finally {
//       setPlacingOrder(false);
//     }
//   };

//   <div>
//     <Card className="sticky top-6">
//       <CardHeader>
//         <CardTitle>Order Summary</CardTitle>
//       </CardHeader>

//       <CardContent className="space-y-5">
//         <div className="flex justify-between text-sm">
//           <span className="text-muted-foreground">Items ({totalItems})</span>

//           <span>{formatPrice(subtotal)}</span>
//         </div>

//         <div className="flex justify-between text-sm">
//           <span className="text-muted-foreground">Shipping</span>

//           <span className="text-muted-foreground">Calculated by server</span>
//         </div>

//         <Separator />

//         <div className="flex justify-between text-lg font-bold">
//           <span>Subtotal</span>
//           <span>{formatPrice(subtotal)}</span>
//         </div>

//         <p className="text-xs text-muted-foreground">
//           Final payable amount, including applicable discounts, shipping and
//           taxes, will be calculated by the server.
//         </p>

//         <button
//           type="button"
//           disabled={
//             placingOrder ||
//             savingAddress ||
//             !selectedAddressId ||
//             showAddressForm
//           }
//           onClick={handlePlaceOrder}
//           className="w-full rounded-md bg-black px-6 py-3 text-white disabled:opacity-50"
//         >
//           {placingOrder ? (
//             <>
//               <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//               Creating Order...
//             </>
//           ) : (
//             "Place Order"
//           )}
//         </button>

//         {/* <RazorpayPaymentButton
//                   orderId={"order_U6IG0UcW8RHee7"}
//                   customer={{
//                     name: `${"test"} ${"user"}`,
//                     email: "testuser@gmail.com",
//                     phone: "123456",
//                   }}
//                 /> */}

//         <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
//           <ShieldCheck className="h-4 w-4" />
//           Secure Checkout
//         </div>

//         <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
//           {paymentMethod === "COD"
//             ? "Pay when your order is delivered."
//             : "Your order will be created as pending until online payment is verified."}
//         </div>
//       </CardContent>
//     </Card>
//   </div>;
// }

"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  Loader2,
  ShoppingBag,
  MapPin,
  Package,
  ShieldCheck,
  ArrowLeft,
  Plus,
  CreditCard,
  Wallet,
  CheckCircle2,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { loadRazorpay } from "@/lib/razorpay";
import type { RazorpayPaymentResponse } from "@/lib/razorpay";


const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Types

interface CartOption {
  id: string;
  optionValue: {
    value: string;
    option: {
      name: string;
    };
  };
}

interface CartItem {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;

  variant: {
    id: string;
    sku: string;
    isActive: boolean;

    product: {
      id: string;
      name: string;

      brand?: {
        name: string;
      };

      productImages: {
        id: string;
        imageUrl: string;
        altText?: string;
        isPrimary: boolean;
        sortOrder: number;
      }[];
    };

    options: CartOption[];

    productPrices: {
      id: string;
      price: string;
      compareAtPrice: string | null;
      currency: string;
      status: string;
      startsAt?: string;
      endsAt?: string | null;
    }[];

    inventories: {
      quantity: number;
      reservedQuantity: number;
    }[];
  };
}

interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  totalItems: number;
}

interface Address {
  id: string;
  type: "SHIPPING" | "BILLING" | "BOTH";

  firstName: string;
  lastName?: string | null;
  phone: string;

  addressLine1: string;
  addressLine2?: string | null;
  landmark?: string | null;

  city: string;
  state: string;
  postalCode: string;
  country: string;

  isDefault: boolean;
}

interface AddressForm {
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

type PaymentMethod = "COD" | "ONLINE";

const initialAddress: AddressForm = {
  firstName: "",
  lastName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function CheckoutPage() {
  const router = useRouter();

  // Cart state
  const [cart, setCart] = React.useState<Cart | null>(null);

  // Address state
  const [addresses, setAddresses] = React.useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] =
    React.useState("");

  const [showAddressForm, setShowAddressForm] =
    React.useState(false);

  const [address, setAddress] =
    React.useState<AddressForm>(initialAddress);

  // Payment state
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>("COD");

  // Loading states
  const [loading, setLoading] = React.useState(true);
  const [savingAddress, setSavingAddress] =
    React.useState(false);

  const [placingOrder, setPlacingOrder] =
    React.useState(false);

  // Fetch cart and addresses
  const fetchCheckoutData = React.useCallback(async () => {
    try {
      setLoading(true);

      const [cartResponse, addressResponse] = await Promise.all([
        fetch(`${API_URL}/api/storefront/cart`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),

        fetch(`${API_URL}/api/storefront/addresses`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const cartResult = await cartResponse.json();
      const addressResult = await addressResponse.json();

      if (!cartResponse.ok || !cartResult.success) {
        throw new Error(
          cartResult.message || "Unable to fetch cart"
        );
      }

      if (!addressResponse.ok || !addressResult.success) {
        throw new Error(
          addressResult.message || "Unable to fetch addresses"
        );
      }

      setCart(cartResult.data);

      const savedAddresses: Address[] =
        addressResult.data ?? [];

      setAddresses(savedAddresses);

      // Automatically select default address
      const defaultAddress = savedAddresses.find(
        (item) => item.isDefault
      );

      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else if (savedAddresses.length > 0) {
        setSelectedAddressId(savedAddresses[0].id);
      } else {
        setShowAddressForm(true);
      }
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load checkout"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchCheckoutData();
  }, [fetchCheckoutData]);

  // Address input handler
  const handleAddressChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setAddress((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save new address
  const handleSaveAddress = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSavingAddress(true);

      const response = await fetch(
        `${API_URL}/api/storefront/addresses`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...address,
            type: "SHIPPING",
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to save address"
        );
      }

      // Expected response: data.address
      const newAddress: Address = result.data.address;

      setAddresses((prev) => [...prev, newAddress]);
      setSelectedAddressId(newAddress.id);

      setAddress(initialAddress);
      setShowAddressForm(false);

      toast.success("Delivery address saved successfully");
    } catch (error) {
      console.error("Address error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save address"
      );
    } finally {
      setSavingAddress(false);
    }
  };

  // Price formatting
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(price);

  // Current active price for display
  const getActivePrice = (item: CartItem) => {
    const now = Date.now();

    return item.variant.productPrices.find((price) => {
      if (price.status !== "ACTIVE") return false;

      const startsAt = price.startsAt
        ? new Date(price.startsAt).getTime()
        : 0;

      const endsAt = price.endsAt
        ? new Date(price.endsAt).getTime()
        : Infinity;

      return startsAt <= now && endsAt > now;
    });
  };

  const items = cart?.items ?? [];

  // Display calculation only.
  // Backend must independently calculate the final order amount.
  const subtotal = items.reduce((total, item) => {
    const price = getActivePrice(item);

    return (
      total +
      Number(price?.price || 0) * item.quantity
    );
  }, 0);

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Available stock
  const getAvailableStock = (item: CartItem) =>
    item.variant.inventories.reduce(
      (total, inventory) =>
        total +
        inventory.quantity -
        inventory.reservedQuantity,
      0
    );

  // Validate cart before order creation
  const validateCart = () => {
    if (!cart || items.length === 0) {
      toast.error("Your cart is empty");
      return false;
    }

    const invalidItem = items.find((item) => {
      const price = getActivePrice(item);

      return (
        !item.variant.isActive ||
        !price ||
        item.quantity > getAvailableStock(item)
      );
    });

    if (invalidItem) {
      toast.error(
        "One or more products are unavailable or out of stock."
      );

      return false;
    }

    return true;
  };

  // Create order
  const handlePlaceOrder = async () => {
    if (!validateCart()) return;

    if (!selectedAddressId) {
      toast.error("Please select a delivery address");
      return;
    }

    try {
      setPlacingOrder(true);

      // create order on backend order table with status pending and payment method online or COD
      const response = await fetch(
        `${API_URL}/api/storefront/orders`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            addressId: selectedAddressId,
            paymentMethod,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to create order"
        );
      }

      const order = result.data;


      const handlePayment = async () => {
        try {
          setLoading(true);

          const isLoaded = await loadRazorpay();

          if (!isLoaded) {
            throw new Error("Unable to load Razorpay");
          }

          const response = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/payments/create-order`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              credentials: "include",
              body: JSON.stringify({ orderId: order.id }),
            }
          );

          const result = await response.json();



          if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to create payment");
          }

          const paymentData = result.data;

          console.log("paymentData", paymentData, "paymentData")

          const options: any = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            amount: paymentData.amount,
            currency: paymentData.currency,
            name: "Viboo",
            description: "Payment for your Viboo order",
            order_id: paymentData.razorpayOrderId,

            prefill: {
              name: `${order.shippingFirstName} ${order.shippingLastName}`,
              email: "ssinghsolanki@gmail.com",
              contact: `${order.shippingPhone}`,
            },

            theme: {
              color: "#F472B6",
            },

            handler: async (paymentResponse: RazorpayPaymentResponse) => {
              console.log("Razorpay response:", paymentResponse);

              

              const response = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/payments/verify`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  credentials: "include",
                  body: JSON.stringify({
                    orderId: order.id,
                    ...paymentResponse,
                  }),
                }
              );

              const result = await response.json();

              router.push(`/thankyou/${order.id}`);

            },
            modal: {
              ondismiss: () => {
                console.log("Razorpay checkout closed");
              },
            },
          };

          const razorpay = new window.Razorpay(options);

          razorpay.on("payment.failed", async (failureResponse) => {
            console.error("Payment failed:", failureResponse);
            console.log("api call")
            const response = await fetch(
              `${API_URL}/api/storefront/orders/${order.id}`,
              {
                method: "PATCH",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  razorpayPaymentId: failureResponse.error.metadata.payment_id,
                  paymentStatus: "FAILED",
                }),
              }
            );

            console.log("api call response", response)

          });

          razorpay.open();
        } catch (error: any) {

          const message =
            error instanceof Error ? error.message : "Something went wrong";

          alert(message);
        } finally {
          setLoading(false);
        }
      };

      handlePayment()

      // Online payment:
      // Backend should create the pending order and
      // initiate the payment gateway.
      //
      // Next step: open Razorpay using the returned
      // payment details and verify payment on backend.
      return
      if (result.data.payment) {
        // Razorpay integration will go here.
        // Do not mark the order as paid on the frontend.
        toast.info("Order created. Payment integration is next.");
        router.push(`/orders/${order.id}`);
      } else {
        throw new Error(
          "Payment initialization was not returned by the server"
        );
      }
    } catch (error) {
      console.error("Order creation error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to place order"
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // Loading UI
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Empty cart UI
  if (!cart || items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <ShoppingBag className="h-14 w-14 text-muted-foreground" />

        <h2 className="text-2xl font-semibold">
          Your cart is empty
        </h2>

        <p className="text-sm text-muted-foreground">
          Add some products before proceeding to checkout.
        </p>

        <Button >
          <Link href="/">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-muted/30 py-8 md:py-12">

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>

          <h1 className="text-3xl font-bold tracking-tight">
            Checkout
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Select your delivery address and complete your order.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_400px]">

          {/* LEFT SECTION */}
          <div className="space-y-6">

            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Delivery Address
                  </CardTitle>

                  {!showAddressForm && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAddressForm(true)}
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Add New Address
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-5">

                {/* Saved Addresses */}
                {addresses.length > 0 && !showAddressForm && (
                  <RadioGroup
                    value={selectedAddressId}
                    onValueChange={setSelectedAddressId}
                    className="space-y-3"
                  >
                    {addresses.map((item) => (
                      <Label
                        key={item.id}
                        htmlFor={item.id}
                        className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${selectedAddressId === item.id
                          ? "border-primary bg-primary/5"
                          : "hover:border-gray-400"
                          }`}
                      >
                        <RadioGroupItem
                          value={item.id}
                          id={item.id}
                          className="mt-1"
                        />

                        <div className="flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">
                              {item.firstName} {item.lastName}
                            </span>

                            {item.isDefault && (
                              <Badge variant="secondary">
                                Default
                              </Badge>
                            )}
                          </div>

                          <p className="text-sm text-muted-foreground">
                            {item.phone}
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {item.addressLine1}
                            {item.addressLine2 &&
                              `, ${item.addressLine2}`}
                            {item.landmark &&
                              `, ${item.landmark}`}
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {item.city}, {item.state} -{" "}
                            {item.postalCode}, {item.country}
                          </p>
                        </div>

                        {selectedAddressId === item.id && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                        )}
                      </Label>
                    ))}
                  </RadioGroup>
                )}

                {/* New Address Form */}
                {showAddressForm && (
                  <form
                    onSubmit={handleSaveAddress}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">
                        Add Delivery Address
                      </h3>

                      {addresses.length > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShowAddressForm(false);
                            setAddress(initialAddress);
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input
                          name="firstName"
                          value={address.firstName}
                          onChange={handleAddressChange}
                          placeholder="First name"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input
                          name="lastName"
                          value={address.lastName}
                          onChange={handleAddressChange}
                          placeholder="Last name"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <Input
                        name="phone"
                        type="tel"
                        value={address.phone}
                        onChange={handleAddressChange}
                        placeholder="10 digit mobile number"
                        pattern="[6-9][0-9]{9}"
                        maxLength={10}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Address Line 1</Label>
                      <Input
                        name="addressLine1"
                        value={address.addressLine1}
                        onChange={handleAddressChange}
                        placeholder="House no, street, area"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Address Line 2 (Optional)</Label>
                      <Input
                        name="addressLine2"
                        value={address.addressLine2}
                        onChange={handleAddressChange}
                        placeholder="Apartment, floor, etc."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Landmark (Optional)</Label>
                      <Input
                        name="landmark"
                        value={address.landmark}
                        onChange={handleAddressChange}
                        placeholder="Nearby landmark"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label>City</Label>
                        <Input
                          name="city"
                          value={address.city}
                          onChange={handleAddressChange}
                          placeholder="City"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>State</Label>
                        <Input
                          name="state"
                          value={address.state}
                          onChange={handleAddressChange}
                          placeholder="State"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Pincode</Label>
                        <Input
                          name="postalCode"
                          value={address.postalCode}
                          onChange={handleAddressChange}
                          placeholder="Pincode"
                          pattern="[0-9]{6}"
                          maxLength={6}
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full sm:w-auto"
                      disabled={savingAddress}
                    >
                      {savingAddress ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving Address...
                        </>
                      ) : (
                        "Save Address"
                      )}
                    </Button>
                  </form>
                )}

                {!showAddressForm && addresses.length === 0 && (
                  <div className="py-5 text-center">
                    <MapPin className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      No delivery address found.
                    </p>

                    <Button
                      className="mt-4"
                      onClick={() => setShowAddressForm(true)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Address
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Order Items ({totalItems})
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                {items.map((item) => {
                  const product = item.variant.product;
                  const price = getActivePrice(item);
                  const sellingPrice = Number(price?.price || 0);

                  const primaryImage = [
                    ...product.productImages,
                  ].sort(
                    (a, b) =>
                      Number(b.isPrimary) -
                      Number(a.isPrimary) ||
                      a.sortOrder - b.sortOrder
                  )[0];

                  return (
                    <div
                      key={item.id}
                      className="flex gap-4"
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {primaryImage?.imageUrl ? (
                          <Image
                            src={primaryImage.imageUrl}
                            alt={
                              primaryImage.altText ||
                              product.name
                            }
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <ShoppingBag className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">
                          {product.name}
                        </h3>

                        {product.brand?.name && (
                          <p className="text-xs text-muted-foreground">
                            {product.brand.name}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap gap-1">
                          {item.variant.options.map((option) => (
                            <Badge
                              key={option.id}
                              variant="secondary"
                              className="text-xs"
                            >
                              {option.optionValue.option.name}:{" "}
                              {option.optionValue.value}
                            </Badge>
                          ))}
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity}
                          </p>

                          <p className="font-semibold">
                            {formatPrice(
                              sellingPrice * item.quantity
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Method
                </CardTitle>
              </CardHeader>

              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) =>
                    setPaymentMethod(value as PaymentMethod)
                  }
                  className="space-y-3"
                >
                  <Label
                    htmlFor="cod"
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${paymentMethod === "COD"
                      ? "border-primary bg-primary/5"
                      : ""
                      }`}
                  >
                    <RadioGroupItem value="COD" id="cod" />

                    <Wallet className="h-5 w-5" />

                    <div className="flex-1">
                      <p className="font-semibold">
                        Cash on Delivery
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </Label>

                  <Label
                    htmlFor="online"
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${paymentMethod === "ONLINE"
                      ? "border-primary bg-primary/5"
                      : ""
                      }`}
                  >
                    <RadioGroupItem
                      value="ONLINE"
                      id="online"
                    />

                    <CreditCard className="h-5 w-5" />

                    <div className="flex-1">
                      <p className="font-semibold">
                        Online Payment
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Pay securely using online payment.
                      </p>
                    </div>
                  </Label>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT SECTION - ORDER SUMMARY */}
          <div>
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Items ({totalItems})
                  </span>

                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Shipping
                  </span>

                  <span className="text-muted-foreground">
                    Calculated by server
                  </span>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <p className="text-xs text-muted-foreground">
                  Final payable amount, including applicable
                  discounts, shipping and taxes, will be
                  calculated by the server.
                </p>

                <button

                  type="button"

                  disabled={
                    placingOrder ||
                    savingAddress ||
                    !selectedAddressId ||
                    showAddressForm
                  }
                  onClick={handlePlaceOrder}
                  className="w-full rounded-md bg-black px-6 py-3 text-white disabled:opacity-50"
                >
                  {placingOrder ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Order...
                    </>
                  ) : (
                    "Place Order"
                  )}
                </button>

                {/* <RazorpayPaymentButton
                  orderId={"order_U6IG0UcW8RHee7"}
                  customer={{
                    name: `${"test"} ${"user"}`,
                    email: "testuser@gmail.com",
                    phone: "123456",
                  }}
                /> */}

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4" />
                  Secure Checkout
                </div>

                <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                  {paymentMethod === "COD"
                    ? "Pay when your order is delivered."
                    : "Your order will be created as pending until online payment is verified."}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
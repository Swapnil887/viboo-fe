"use client";

import * as React from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Loader2,
  ShoppingCart,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Types based on your actual API response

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

interface CartResponse {
  success: boolean;
  data: Cart;
}

export function BasketDrawer({ cartData }: { cartData: Cart }) {
  const [open, setOpen] = React.useState(false);
  const [cart, setCart] = React.useState<Cart | null>(cartData || null);
  const [loading, setLoading] = React.useState(false);
  const [updatingItem, setUpdatingItem] = React.useState<string | null>(null);

 
  // Update item quantity
  const updateQuantity = async (
    item: CartItem,
    newQuantity: number
  ) => {
    if (newQuantity < 1) return;

    const availableStock = item.variant.inventories.reduce(
      (total, inventory) =>
        total + inventory.quantity - inventory.reservedQuantity,
      0
    );

    if (newQuantity > availableStock) {
      toast.error(`Only ${availableStock} items available`);
      return;
    }

    try {
      setUpdatingItem(item.id);

      const response = await fetch(
        `${API_URL}/api/storefront/cart/items/${item.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quantity: newQuantity,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update quantity");
      }

      // Update local cart
      setCart((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          items: previous.items.map((cartItem) =>
            cartItem.id === item.id
              ? { ...cartItem, quantity: newQuantity }
              : cartItem
          ),
        };
      });

      toast.success("Cart updated");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  // Remove item from cart
  const removeItem = async (itemId: string) => {
    try {
      setUpdatingItem(itemId);

      const response = await fetch(
        `${API_URL}/api/storefront/cart/items/${itemId}`,
        {
          method: "DELETE"
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to remove item");
      }

      setCart((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          items: previous.items.filter(
            (item) => item.id !== itemId
          ),
        };
      });

      toast.success("Item removed from cart");
    } catch (error) {
      console.error(error);
      toast.error("Unable to remove item");
    } finally {
      setUpdatingItem(null);
    }
  };

  // Calculate totals
  const subtotal =
    cart?.items.reduce((total, item) => {
      const price = item.variant.productPrices.find(
        (p) => p.status === "ACTIVE"
      );

      return total + Number(price?.price || 0) * item.quantity;
    }, 0) || 0;

  const totalItems =
    cart?.items.reduce(
      (total, item) => total + item.quantity,
      0
    ) || 0;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(price);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute right-[-10%] top-[-12%] flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
                {totalItems}
              </span>
            )}
          </Button>
        }
      />

      <DrawerContent className="ml-auto flex h-[90dvh] w-full flex-col sm:max-w-lg">
        <DrawerHeader className="border-b text-left">
          <div className="flex items-center justify-between">
            <div>
              <DrawerTitle className="text-xl">
                Your Shopping Bag ({totalItems})
              </DrawerTitle>
              <DrawerDescription>
                Review your selected products.
              </DrawerDescription>
            </div>

            <DrawerClose
              render={
                <Button variant="ghost" size="icon">
                  <X className="h-5 w-5" />
                </Button>
              }
            />
          </div>
        </DrawerHeader>

        {/* Cart Content */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          {loading ? (
            <div className="flex h-60 items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
            </div>
          ) : !cart || cart.items.length === 0 ? (
            <div className="flex h-full min-h-60 flex-col items-center justify-center text-center">
              <ShoppingCart className="mb-4 h-14 w-14 text-muted-foreground" />

              <h3 className="text-lg font-semibold">
                Your cart is empty
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Looks like you haven't added anything yet.
              </p>

              <Button
                className="mt-5"
                onClick={() => setOpen(false)}
              >
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {cart.items.map((item) => {
                const product = item.variant.product;

                const price = item.variant.productPrices.find(
                  (p) => p.status === "ACTIVE"
                );

                const sellingPrice = Number(price?.price || 0);
                const comparePrice = Number(
                  price?.compareAtPrice || 0
                );

                const availableStock =
                  item.variant.inventories.reduce(
                    (total, inventory) =>
                      total +
                      inventory.quantity -
                      inventory.reservedQuantity,
                    0
                  );

                const primaryImage =
                  [...product.productImages].sort(
                    (a, b) =>
                      Number(b.isPrimary) - Number(a.isPrimary) ||
                      a.sortOrder - b.sortOrder
                  )[0];

                const isUpdating = updatingItem === item.id;

                return (
                  <div
                    key={item.id}
                    className="flex gap-4 border-b pb-5"
                  >
                    {/* Product Image */}
                    <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                      {primaryImage?.imageUrl ? (
                        <Image
                          src={primaryImage.imageUrl}
                          alt={
                            primaryImage.altText || product.name
                          }
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {product.name}
                          </h3>

                          {product.brand?.name && (
                            <p className="text-xs text-muted-foreground">
                              {product.brand.name}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-destructive disabled:opacity-50"
                          aria-label="Remove product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Variant Options */}
                      <div className="flex flex-wrap gap-1">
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

                      {/* Price */}
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">
                          {formatPrice(sellingPrice)}
                        </span>

                        {comparePrice > sellingPrice && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(comparePrice)}
                          </span>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-md border">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-none"
                            disabled={
                              item.quantity <= 1 || isUpdating
                            }
                            onClick={() =>
                              updateQuantity(
                                item,
                                item.quantity - 1
                              )
                            }
                          >
                            <Minus className="h-3 w-3" />
                          </Button>

                          <span className="min-w-8 text-center text-sm">
                            {isUpdating ? (
                              <Loader2 className="mx-auto h-3 w-3 animate-spin" />
                            ) : (
                              item.quantity
                            )}
                          </span>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-none"
                            disabled={
                              isUpdating ||
                              item.quantity >= availableStock
                            }
                            onClick={() =>
                              updateQuantity(
                                item,
                                item.quantity + 1
                              )
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <p className="text-sm font-semibold">
                          {formatPrice(
                            sellingPrice * item.quantity
                          )}
                        </p>
                      </div>

                      <p className="text-xs text-muted-foreground">
                        {availableStock > 0
                          ? `${availableStock} available`
                          : "Currently out of stock"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart Summary */}
        {!loading && cart && cart.items.length > 0 && (
          <DrawerFooter className="border-t bg-background">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Total items
                </span>
                <span>{totalItems}</span>
              </div>

              <div className="flex justify-between text-lg font-semibold">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <p className="text-xs text-muted-foreground">
                Shipping and applicable discounts are calculated at
                checkout.
              </p>
            </div>

            <Button
              className="h-11 w-full"
              onClick={() => {
                setOpen(false);
                window.location.href = "/checkout";
              }}
            >
              Proceed to Checkout
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setOpen(false)}
            >
              Continue Shopping
            </Button>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}

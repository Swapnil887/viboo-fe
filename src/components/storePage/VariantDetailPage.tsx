
"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  brand?: {
    name: string;
    slug: string;
  };
  productAttributes: {
    attribute: {
      name: string;
    };
    attributeValue?: {
      value: string;
    } | null;
    valueText?: string | null;
    valueNumber?: number | null;
    valueBoolean?: boolean | null;
  }[];
  productOptions: {
    id: string;
    name: string;
    slug: string;
    values: {
      id: string;
      value: string;
      slug: string;
    }[];
  }[];
  productVariants: {
    id: string;
    sku: string;
    barcode?: string;
    weight: string | number;
    isActive: boolean;
    options: {
      optionValue: {
        id: string;
        value: string;
        option: {
          name: string;
        };
      };
    }[];
    productPrices: {
      price: string;
      compareAtPrice: string | null;
      currency: string;
    }[];
    inventories: {
      quantity: number;
      reservedQuantity: number;
    }[];
    productImages: {
      imageUrl: string;
      altText: string | null;
    }[];
  }[];
  productImages: {
    imageUrl: string;
    altText: string | null;
    variantId: string | null;
  }[];
}

interface Props {
  product: any;
}

export default function ProductDetails({ product }: Props) {

  // Get first active variant
  const firstVariant = product.productVariants.find(
    (variant:any) => variant.isActive
  );

  // Set initial selected options from first variant
  const initialOptions = Object.fromEntries(
    (firstVariant?.options ?? []).map((item:any) => [
      item.optionValue.option.name,
      item.optionValue.value,
    ])
  );

  const [selectedOptions, setSelectedOptions] =
    useState<Record<string, string>>(initialOptions);

  const [quantity, setQuantity] = useState(1);

  // Find variant matching selected options
  const selectedVariant = useMemo(() => {
    return product.productVariants.find((variant:any) => {
      if (!variant.isActive) return false;

      return variant.options.every((item:any) => {
        const optionName = item.optionValue.option.name;
        const optionValue = item.optionValue.value;

        return selectedOptions[optionName] === optionValue;
      }) &&
        Object.keys(selectedOptions).length === variant.options.length;
    });
  }, [product.productVariants, selectedOptions]);

  // Selected variant price
  const currentPrice = selectedVariant?.productPrices[0];

  const price = currentPrice
    ? Number(currentPrice.price)
    : null;

  const compareAtPrice = currentPrice?.compareAtPrice
    ? Number(currentPrice.compareAtPrice)
    : null;

  // Selected variant stock
  const availableStock = selectedVariant?.inventories.reduce(
    (total:any, inventory:any) =>
      total +
      Math.max(
        0,
        inventory.quantity - inventory.reservedQuantity
      ),
    0
  ) ?? 0;

  // Selected variant images
  const images = selectedVariant?.productImages?.length
    ? selectedVariant.productImages
    : product.productImages.filter(
      (image:any) => image.variantId === null
    );

  const [selectedImage, setSelectedImage] = useState(0);

  // Product attributes
  const attributes = product.productAttributes.map((item:any) => ({
    name: item.attribute.name,
    value:
      item.attributeValue?.value ??
      item.valueText ??
      item.valueNumber?.toString() ??
      (item.valueBoolean != null
        ? String(item.valueBoolean)
        : ""),
  }));

  // Handle option selection
  const handleOptionChange = (
    optionName: string,
    value: string
  ) => {
    setSelectedOptions((previous) => ({
      ...previous,
      [optionName]: value,
    }));

    setSelectedImage(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

        {/* Product Images */}
        <div>
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
            {images[selectedImage] && (
              <img
                src={images[selectedImage].imageUrl}
                alt={
                  images[selectedImage].altText ??
                  product.name
                }
                className="w-full h-full object-contain"
              />
            )}
          </div>

          <div className="flex gap-3 mt-4">
            {images.map((image:any, index:number) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`w-20 h-20 border rounded-lg overflow-hidden ${selectedImage === index
                  ? "border-black"
                  : "border-gray-200"
                  }`}
              >
                <img
                  src={image.imageUrl}
                  alt={image.altText ?? product.name}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Information */}
        <div>

          <p className="text-sm text-gray-500">
            {product.brand?.name}
          </p>

          <h1 className="text-3xl font-semibold mt-2">
            {product.name}
          </h1>

          <p className="text-gray-600 mt-3">
            {product.description}
          </p>

          {/* Price */}
          <div className="flex gap-3 items-center mt-6">
            {price !== null ? (
              <>
                <span className="text-2xl font-bold">
                  {currentPrice.currency} {price}
                </span>

                {compareAtPrice !== null && (
                  <span className="line-through text-gray-400">
                    {currentPrice.currency} {compareAtPrice}
                  </span>
                )}
              </>
            ) : (
              <span>Select an available variant</span>
            )}
          </div>

          {/* Dynamic Options */}
          <div className="mt-8 space-y-5">

            {product.productOptions.map((option:any) => (
              <div key={option.id}>

                <h3 className="font-medium mb-3">
                  Select {option.name}
                </h3>

                <div className="flex gap-3 flex-wrap">
                  {option.values.map((value:any) => {

                    const isSelected =
                      selectedOptions[option.name] === value.value;

                    return (
                      <button
                        key={value.id}
                        onClick={() =>
                          handleOptionChange(
                            option.name,
                            value.value
                          )
                        }
                        className={`px-5 py-2 border rounded-lg ${isSelected
                          ? "bg-black text-white border-black"
                          : "border-gray-300"
                          }`}
                      >
                        {value.value}
                      </button>
                    );
                  })}
                </div>

              </div>
            ))}

          </div>

          {/* Selected Variant Details */}
          {selectedVariant ? (
            <div className="mt-6 space-y-2">

              <p>
                SKU: {selectedVariant.sku}
              </p>

              <p>
                Weight: {selectedVariant.weight}
              </p>

              <p>
                {availableStock > 0
                  ? `In Stock (${availableStock})`
                  : "Out of Stock"}
              </p>

            </div>
          ) : (
            <p className="mt-6 text-red-500">
              This combination is not available.
            </p>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-4 mt-6">
            <button
              disabled={quantity <= 1}
              onClick={() =>
                setQuantity((previous) => previous - 1)
              }
              className="border px-4 py-2 rounded"
            >
              -
            </button>

            <span>{quantity}</span>

            <button
              disabled={
                !selectedVariant ||
                quantity >= availableStock
              }
              onClick={() =>
                setQuantity((previous) => previous + 1)
              }
              className="border px-4 py-2 rounded"
            >
              +
            </button>
          </div>

          {/* Add to Cart */}
          <button
            disabled={
              !selectedVariant ||
              availableStock === 0 ||
              !currentPrice
            }
            className="w-full bg-black text-white py-3 rounded-lg mt-6 disabled:opacity-40"
            onClick={async () => {
              console.log({
                productId: product.id,
                variantId: selectedVariant?.id,
                quantity,
              });
              const addToCart = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/cart/items`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  credentials: "include",
                  body: JSON.stringify({
                    productId: product.id,
                    variantId: selectedVariant?.id,
                    quantity: Number(quantity),
                  }),
                }
              );

              const result = await addToCart.json();

              if (addToCart.ok && result.success) {
                toast.success(result.message);
              } else {
                toast.error(result.message || "Something went wrong");
              }
            }}
          >
            Add to Cart
          </button>

        </div>
      </div>

      {/* Product Attributes */}
      <div className="mt-16">
        <h2 className="text-2xl font-semibold mb-5">
          Product Details
        </h2>

        <div className="border rounded-lg divide-y">
          {attributes.map((attribute:any, index:number) => (
            <div
              key={index}
              className="flex justify-between p-4"
            >
              <span className="font-medium">
                {attribute.name}
              </span>

              <span className="text-gray-600">
                {attribute.value}
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

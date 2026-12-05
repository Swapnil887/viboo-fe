import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types/product";
import { ArrowUpRight, Heart, ShoppingBag } from "lucide-react";

interface Props {
  product: any;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function ProductCard({ product }: Props) {
  const {
    name,
    slug,
    brand,
    image,
    price,
    compareAtPrice,
    isFeatured,
    variants,
  } = product;

  const hasMultiplePrices = price && price.min !== price.max;

  const displayPrice = price
    ? hasMultiplePrices
      ? `${formatPrice(price.min)} – ${formatPrice(price.max)}`
      : formatPrice(price.min)
    : "Price unavailable";

  const originalPrice = compareAtPrice?.min ?? null;

  const discountPercentage =
    originalPrice && price?.min && originalPrice > price.min
      ? Math.round(((originalPrice - price.min) / originalPrice) * 100)
      : 0;

  const inStock = variants?.some((variant: any) => variant.inStock);

  return (
    <article className="group flex min-w-0 flex-col rounded-2xl border border-[#EFE6DC] bg-[#FFFDF9] p-2.5 transition-all duration-300 hover:border-[#DCCABD] hover:shadow-[0_12px_30px_-12px_rgba(41,37,33,0.12)] sm:rounded-3xl sm:p-3">
      {/* Product Image */}
      <div className="relative overflow-hidden rounded-xl bg-[#F5EDE4] sm:rounded-2xl">
        <Link
          href={`/products/${slug}`}
          className="relative block aspect-[3/4]"
        >
          {image ? (
            <Image
              src={image}
              alt={name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-3 text-center text-xs font-medium text-[#8C7D70]">
              No image available
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#292521]/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5 sm:left-3 sm:top-3">
          {isFeatured && (
            <span className="w-fit rounded-full bg-[#FAF7F2]/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#55483F] shadow-sm backdrop-blur-sm sm:px-3 sm:text-[11px]">
              Bestseller
            </span>
          )}

          {discountPercentage > 0 && (
            <span className="w-fit rounded-full bg-[#B77950] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm sm:px-3 sm:text-[11px]">
              {discountPercentage}% OFF
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          aria-label={`Add ${name} to wishlist`}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#E8DDD0] bg-[#FAF7F2]/95 text-[#55483F] shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-[#B77950] hover:bg-[#B77950] hover:text-white sm:right-3 sm:top-3 sm:h-9 sm:w-9"
        >
          <Heart className="h-4 w-4" />
        </button>

        {/* Desktop Quick Action */}
        <Link
          href={`/products/${slug}`}
          className="absolute bottom-3 left-3 right-3 hidden translate-y-2 items-center justify-center gap-1.5 rounded-full bg-[#292521]/95 px-4 py-2.5 text-xs font-semibold tracking-wide text-[#FAF7F2] opacity-0 shadow-md backdrop-blur-sm transition-all duration-300 hover:bg-[#B77950] group-hover:translate-y-0 group-hover:opacity-100 sm:flex"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>View Product</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between px-1 pb-1 pt-3 sm:px-1.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            {brand ? (
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A8879] sm:text-[11px]">
                {brand}
              </p>
            ) : (
              <span />
            )}

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium ${
                inStock ? "text-[#3F6E52]" : "text-[#A64B42]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  inStock ? "bg-[#3F6E52]" : "bg-[#A64B42]"
                }`}
              />
              {inStock ? "In Stock" : "Sold Out"}
            </span>
          </div>

          <Link href={`/products/${slug}`} className="mt-1.5 block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#292521] transition-colors group-hover:text-[#B77950] sm:text-[15px]">
              {name}
            </h3>
          </Link>
        </div>

        {/* Pricing */}
        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-t border-[#F2EAE1] pt-2.5">
          <span className="text-sm font-bold text-[#292521] sm:text-base">
            {displayPrice}
          </span>

          {originalPrice &&
            price?.min &&
            originalPrice > price.min && (
              <span className="text-xs font-medium text-[#A18F81] line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
        </div>
      </div>
    </article>
  );
}
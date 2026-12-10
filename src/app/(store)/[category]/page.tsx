import CategoryListing from "@/components/storePage/CategoryListing";
import { Category } from "@/types/category";

import ProductListing from "@/components/products/ProductListing";
import { Product, ProductFilter } from "@/types/product";

async function getProducts({ category, attributes, page }: any): Promise<Product[] | false> {
  try {
    const filter = {
      category: [category],
      attribute: attributes ? JSON.parse(attributes) : {},
    };

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/products?filter=${encodeURIComponent(
        JSON.stringify(filter),
      )}&limit=1&page=${page || 1}`,
    );

    console.log("response", response);

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await response.json();
    console.log("data", data);
    return Array.isArray(data) ? data : data;
  } catch (error) {
    console.error("Error fetching products:", error);
    return false;
  }
}

async function getFilters({ category }: any): Promise<ProductFilter[] | false> {
  try{const response = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/categories/${category}/filters`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch filters");
  }

  const fetchedData = await response.json();
  return fetchedData ? fetchedData.data.filters : [];}catch(error){
    console.error("Error fetching filters:", error);
    return false;
  }
}

async function getCategories(): Promise<Category[] | false  > {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/categories`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }

  const data = await response.json();

  return data.data;
}
interface Props {
  params: Promise<{
    category: string;
  }>;

  searchParams: Promise<{
    page?: string;
    limit?: string;
    attributes?: any
  }>;
}

export default async function CategoriesPage({ params, searchParams }: Props) {
  const { category } = await params;
  const { attributes, page } = await searchParams;
  // get query params from url
  let products: any, filters;
  let categories: Category[] | false = false;

  if (category == "category") {
    categories = await getCategories()
  } else {
    [products, filters] = await Promise.all([getProducts({ category, attributes, page }), getFilters({ category })]);
  }

  console.log("categories--", products, filters, categories);

  return category == "category" ? (
    <CategoryListing categories={categories || []} />
  ) : (
    <ProductListing
      products={products?.products || []}
      filters={filters || []}
      paginationData={products?.pagination}
    />
  );
}

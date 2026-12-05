
import type { Metadata } from "next";
// import HomePage from "@/components/pages/storeFront/HomePage";

const siteUrl = "https://your-domain.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    absolute: "Viboo | Trendy Kids Clothing & Fashion Online",
  },

  description:
    "Discover adorable and trendy kids clothing at Viboo. Shop stylish outfits for boys and girls, with comfortable everyday fashion for your little ones.",

  keywords: [
    "kids clothing",
    "kids fashion",
    "boys clothing",
    "girls clothing",
    "children clothing online",
    "kids wear India",
    "baby clothes",
    "trendy kids outfits",
    "Viboo",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Viboo | Trendy Kids Clothing & Fashion Online",
    description:
      "Explore stylish, comfortable and adorable clothing for your little ones. Discover the latest kids fashion at Viboo.",
    url: "/",
    siteName: "Viboo",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/og/homepage.jpg",
        width: 1200,
        height: 630,
        alt: "Viboo - Trendy Kids Clothing",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Viboo | Trendy Kids Clothing",
    description:
      "Discover trendy and comfortable clothing for your little ones at Viboo.",
    images: ["/images/og/homepage.jpg"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default async function Page() {
  // const fetchHomePageData = async () => {
  //   try {
  //     const [categoriesResponse, productsResponse] = await Promise.all([
  //       fetch(
  //         `${process.env.BACKEND_URL}/api/storefront/categories?showcategoryparent=false`
  //       ),
  //       fetch(
  //         `${process.env.BACKEND_URL}/api/storefront/products?filter={"category":["clothing"]}&limit=4`
  //       ),
  //     ]);

  //     if (!categoriesResponse.ok || !productsResponse.ok) {
  //       throw new Error("Failed to fetch homepage data");
  //     }

  //     const [categories, products] = await Promise.all([
  //       categoriesResponse.json(),
  //       productsResponse.json(),
  //     ]);

  //     return {
  //       categories: categories?.data || [],
  //       products: products?.products || [],
  //     };
  //   } catch (error) {
  //     console.error("Error fetching homepage data:", error);

  //     return {
  //       categories: [],
  //       products: [],
  //     };
  //   }
  // };

  // const { categories, products } = await fetchHomePageData();

  return (
   <>
    {/* <HomePage
      sectionsData={[
        {
          sectionData: categories.map((category: any) => ({
            name: category?.name,
            subtitle:
              category?.subtitle || "Everyday comfort, endless style",
            image:
              category?.imageUrl || "/images/categories/boys.png",
            href: `/${category?.slug}`,
          })),
          headerData: {
            headerTitle: "Shop by Category",
            mainTitle: "Discover Our Categories",
            subTitle: "Explore our wide range of products",
            showViewAll: true,
            viewAllLink: "/categories",
            buttonText: "View All Categories",
          },
        },
      ]}
      newArrivals={products.map((product: any, index: number) => ({
        id: product?.id || index,
        name: product?.name || "",
        brand: product?.brand || "",
        price: product?.price?.min || 0,
        originalPrice: product?.price?.max || null,
        image: product?.image || "/images/products/product-4.png",
        badge: "Popular",
        slug: product?.slug || "",
      }))}
    /> */}
Homepage
    </>
  );
}

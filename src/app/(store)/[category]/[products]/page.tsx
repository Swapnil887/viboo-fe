import ProductDetails from "@/components/storePage/VariantDetailPage";

type Props = {
  params: Promise<{
    products: string;
  }>;
};

export default async function ProductVariantPage({ params }: Props) {
  const { products } = await params;
  console.log("products",products)
  const fetchProductData = async (products: string) => {
    // Simulate fetching data for the variant
    const fetchVariantData = await fetch(`${process.env.BACKEND_URL}/api/products/${products}`);

    if (!fetchVariantData.ok) {
      throw new Error('Failed to fetch variant data');
    }

    const data = await fetchVariantData.json();

    return data.data;
  }

  let data = await fetchProductData(products)
 

  return <ProductDetails product={data} />;
}
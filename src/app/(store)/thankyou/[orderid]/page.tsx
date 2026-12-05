import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import ThankYouPage from "@/components/ThankyouPage/ThankyouPage";


const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

async function getOrder(orderId: string): Promise<any | null> {
  // credentials: "include" does nothing on the server, so forward cookies manually
  const cookieStore = await cookies();

  const response = await fetch(`${API_URL}/api/storefront/orders/${orderId}`, {
    method: "GET",
    headers: {
      Cookie: cookieStore.toString(),
    },
    cache: "no-store",
  });

  if (response.status === 404) return null;

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.message || "Unable to fetch order");
  }

  const result = await response.json();
  return result.data.order;
}

export default async function Page({
  params,
}: {
  params: Promise<{ orderid: string }>;
}) {
  const { orderid } = await params;

  const order = await getOrder(orderid);

  if (!order) notFound();

  return <ThankYouPage order={order} />;
}
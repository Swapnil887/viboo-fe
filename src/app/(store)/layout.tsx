import Navbar from "@/components/storefront/Navbar";
import Footer from "@/components/storefront/Footer";
import { Toaster } from "@/components/ui/sonner";
import { getUserCookie } from "@/lib/cookies";
import { cookies } from "next/headers";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // const userCookie: any = await getUserCookie();
  // const cookieStore = await cookies();
  // const response = await fetch(`${API_URL}/api/storefront/cart`, {
  //   method: "GET",
  //   credentials: "include",
  //   headers: {
  //     "Content-Type": "application/json",
  //     Cookie: cookieStore.toString(),
  //   },
  //   cache: "no-store",
  // });
  // const cartData = await response.json();
  return (
    <>

      <main>
        {/* <Navbar cartData={cartData} userCookie={userCookie} /> */}
        {children}
        <Toaster position="bottom-right" richColors />
        <Footer />
      </main>


    </>
  );
}

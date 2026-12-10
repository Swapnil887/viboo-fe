// middleware.ts  (or proxy.ts on Next 16)
import { NextRequest, NextResponse } from "next/server";
import { getUserCookie } from "./lib/cookies";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLoggedIn = await getUserCookie()
  console.log("isLoggedIn", isLoggedIn)
  const isAuthPage = pathname.startsWith("/auth");
  const isAdminPage = pathname.startsWith("/admin")
  const isDashboardPage = pathname.startsWith("/dashboard")


  // // Not logged in, trying to open a protected page
  // if ((isLoggedIn && isAdminPage && isLoggedIn.role != "ADMIN") || (isAdminPage && !isLoggedIn)) {

  //   return NextResponse.redirect(new URL("/", req.url));
  // }

  // // Not logged in, trying to open a protected page
  // if (!isLoggedIn && !isAuthPage) {
  //   const url = new URL("/auth/login", req.url);
  //   url.searchParams.set("redirect", pathname);
  //   return NextResponse.redirect(url);
  // }

   if(!isLoggedIn && isDashboardPage){
     const url = new URL("/auth/login", req.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
   }

  // // Already logged in, trying to open login/signup
  if (isLoggedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

// Only run on these routes
// export const config = {
//   matcher: ["/account/:path*", "/orders/:path*", "/checkout/:path*", "/auth/:path*"],
// };
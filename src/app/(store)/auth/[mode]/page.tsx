import AuthForm from "@/components/auth/AuthForm";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
const MODES = ["login", "signup"] as const;
type Mode = (typeof MODES)[number];

// Pre-render only /auth/login and /auth/signup
export function generateStaticParams() {
  return MODES.map((mode) => ({ mode }));
}

// Any other value (e.g. /auth/abc) returns 404
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ mode: string }>;
}) {
  const { mode } = await params;
  return { title: mode === "signup" ? "Create account" : "Log in" };
}

export default async function Page({
  params,
}: {
  params: Promise<{ mode: string }>;
}) {
  const { mode } = await params;
  const cookieStore = await cookies();
  if (!MODES.includes(mode as Mode)) notFound();

  const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/me`, {
    headers: {
      Cookie: cookieStore.toString(), // forwards all cookies from the browser's request
    },
  });
  const data = await res.json();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafaf8] px-4">

      <AuthForm mode={mode as Mode} />
    </div>
  );
}
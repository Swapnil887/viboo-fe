
import { NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export async function POST() {
    try {
        // Call Express backend
        const backendRes = await fetch(
            `${BACKEND_URL}/api/users/logout`,
            {
                method: "POST",
                cache: "no-store",
            }
        );

        const data = await backendRes.json().catch(() => ({}));

        if (!backendRes.ok) {
            return NextResponse.json(
                { message: data.message || "Logout failed" },
                { status: backendRes.status }
            );
        }

        const res = NextResponse.json({
            success: true,
            message: "Logout successful",
        });

        // Clear Next.js user cookie
        res.cookies.set("user", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        // Clear authentication cookies on Next.js domain
        res.cookies.set("accessToken", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        res.cookies.set("refreshToken", "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        return res;

    } catch (error) {
        console.error("Logout error:", error);

        return NextResponse.json(
            { message: "Something went wrong" },
            { status: 500 }
        );
    }
}

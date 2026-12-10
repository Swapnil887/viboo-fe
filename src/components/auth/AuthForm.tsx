"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Mode = "login" | "signup";

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

const CONTENT = {
    login: {
        title: "Welcome back",
        button: "Log in",
        switchText: "Don't have an account?",
        switchLabel: "Sign up",
        switchHref: "/auth/signup",
        endpoint: "/api/auth/login",
    },
    signup: {
        title: "Create your account",
        button: "Sign up",
        switchText: "Already have an account?",
        switchLabel: "Log in",
        switchHref: "/auth/login",
        endpoint: "/api/users/register",
    },
} as const;

export default function AuthForm({ mode }: { mode: Mode }) {
    const router = useRouter();
    const content = CONTENT[mode];

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError("");

        const formData = new FormData(e.currentTarget);
        const body = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`${content.endpoint}`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Something went wrong");
            }

            router.push("/");
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
        {/* <div onClick={async () => {
        const res = await fetch(`${API_URL}/api/users/me`, { credentials: "include" });
        const data = await res.json();
        console.log(data);
      }}>me</div> */}
        <form
            onSubmit={handleSubmit}
            className="w-full max-w-md bg-white rounded-xl shadow-sm p-8 space-y-4"
        >
            <h1 className="text-2xl font-bold text-gray-900">{content.title}</h1>


            {mode === "signup" && (
                <>
                    <input
                        name="firstName"
                        type="text"
                        placeholder="First name"
                        required
                        className="w-full border rounded-lg px-4 py-2"
                    />
                    <input
                        name="lastName"
                        type="text"
                        placeholder="Last name"
                        required
                        className="w-full border rounded-lg px-4 py-2"
                    />

                </>
            )}

            <input
                name="email"
                type="email"
                placeholder="Email"
                required
                className="w-full border rounded-lg px-4 py-2"
            />

            <input
                name="password"
                type="password"
                placeholder="Password"
                required
                minLength={8}
                className="w-full border rounded-lg px-4 py-2"
            />

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-gray-900 text-white rounded-lg py-2 disabled:opacity-50"
            >
                {loading ? "Please wait..." : content.button}
            </button>

            <p className="text-sm text-gray-500 text-center">
                {content.switchText}{" "}
                <Link href={content.switchHref} className="text-gray-900 font-medium">
                    {content.switchLabel}
                </Link>
            </p>
        </form>
        </>
    );
}
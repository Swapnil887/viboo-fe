import { encrypt } from '@/lib/encryption'
import { NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json()

        if (!email || !password) {
            return NextResponse.json(
                { message: 'Email and password are required' },
                { status: 400 }
            )
        }

        // Call Express backend
        const backendRes = await fetch(`${BACKEND_URL}/api/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            cache: 'no-store',
        })

        const data = await backendRes.json().catch(() => ({}))

        if (!backendRes.ok) {
            return NextResponse.json(
                { message: data.message || 'Login failed' },
                { status: backendRes.status }
            )
        }

        const user = data.data.user ?? null
        const res = NextResponse.json({ user })

        // Set "user" cookie first (before appending raw Set-Cookie headers)
        if (user) {


            // Set new cookie with updated data
            const encryptedData = await encrypt(JSON.stringify(user))
            res.cookies.set("user", encryptedData, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
                maxAge: 60 * 60 * 24 * 7, // 7 days, keep in sync with refreshToken
            })
        }

        // Forward Set-Cookie headers from Express (accessToken, refreshToken)
        const setCookies = backendRes.headers.getSetCookie()
        console.log('Set-Cookie headers from backend:', setCookies)
        for (const cookie of setCookies) {
            const cleaned = cookie.replace(/;\s*Domain=[^;]+/i, '')
            res.headers.append('Set-Cookie', cleaned)
        }

        return res
    } catch (err) {
        console.error('Login error:', err)
        return NextResponse.json({ message: 'Something went wrong' }, { status: 500 })
    }
}
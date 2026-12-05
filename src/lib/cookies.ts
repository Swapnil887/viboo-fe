'use server'

import CryptoJS from 'crypto-js'
import { cookies } from 'next/headers'
import { decrypt, encrypt } from './encryption'




const USER_ROLE = {
  ADMINISTRATOR: 'administrator',
  CUSTOMER: 'customer',
}

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY
if (!ENCRYPTION_KEY) {
  throw new Error('ENCRYPTION_KEY environment variable is not set')
}

export interface UserCookie {
  role: string
  memberships: string
  email?: string | null
  wp_id?: number | null
  is_affiliate?: boolean
}

export const getUserCookie = async (): Promise<UserCookie | undefined> => {
  try {
    const asyncCustomerCookie = await cookies()
    const customerCookie = asyncCustomerCookie.get('user')?.value
    if (customerCookie) {
      const decryptedData = await decrypt(customerCookie || '')
      return JSON.parse(decryptedData)
    }
    return undefined
  } catch (error) {
    console.error('Error decrypting cookie:', error)
    return undefined
  }
}

export const deleteUserCookie = async (cookieName: string) => {
  try {
    const userMembershipCookie = await cookies()
    userMembershipCookie.delete(cookieName)
    return true
  } catch (error) {
    console.error('Error deleting user cookie:', error)
    return false
  }
}

export const decryptData = async (encryptedData: string) => {
  const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY)
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8))
}

export const getCustomerCheck = async (pathname: string) => {
  try {
    const userCookie = await getUserCookie()
    if (!userCookie) return { isAdmin: false, hasProductAccess: false }

    const { role: userRole, memberships } = userCookie

    // Check admin access
    const isAdmin = userRole === USER_ROLE.ADMINISTRATOR

    // Check product access
    // const hasProductAccess = isPathMatchingProductSlugs(pathname, totalProductSlugs, memberships)

    return {
      // hasProductAccess,
      isAdmin,
    }
  } catch (error) {
    console.error('Error checking customer access:', error)
    return {
      hasProductAccess: false,
      isAdmin: false,
    }
  }
}

// Helper function migrated from dynamicPages.ts
function isPathMatchingProductSlugs(
  pathname: string,
  slugs: { slug: string; membership_id: string }[],
  memberships: { level_id: string; expire_time: string }[],
): boolean {
  if (!Array.isArray(slugs) || !Array.isArray(memberships)) return false

  // Find matching slug entry
  const matchingSlug = slugs.find((slugData) => pathname.includes(slugData.slug))
  if (!matchingSlug) return false

  // Find corresponding membership
  const matchingMembership = memberships.find(
    (membership) => membership.level_id === matchingSlug.membership_id,
  )
  if (!matchingMembership) return false

  const updateTime = new Date(matchingMembership.expire_time)
  return new Date() < updateTime
}

export const getUserRole = async (): Promise<string | undefined> => {
  try {
    const userCookie = await getUserCookie()
    return userCookie?.role
  } catch (error) {
    console.error('Error getting user role:', error)
    return USER_ROLE.CUSTOMER
  }
}

export const getDecryptedCookieData = async () => {
  try {
    const cookieStore = await cookies()
    const customerCookie = cookieStore.get('customer')

    if (!customerCookie?.value) {
      return null
    }

    const decryptedData = await decrypt(customerCookie.value)
    return JSON.parse(decryptedData)
  } catch (error) {
    console.error('Error decrypting cookie data:', error)
    return null
  }
}

export const isUserLoggedIn = async () => {
  try {
    const cookiesObj = await cookies()
    const customerCookie = cookiesObj.get('customer')

    if (customerCookie?.value) {
      return true
    }

    return false
  } catch (error) {
    console.error('Error checking if user is logged in:', error)
    return false
  }
}

export const getWpId = async () => {
  try {
    const userCookie = await getUserCookie()
    if (!userCookie) return null

    return userCookie?.wp_id
  } catch (error) {
    console.error('Error checking customer access:', error)
    return null
  }
}
export const setCustomCookie = async (cookieName: string, cookieValue: string) => {
  try {
    const asyncCookies = await cookies()
    asyncCookies.set(cookieName, cookieValue, {
      httpOnly: false, // Allow client-side access for user display
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })
  } catch (error) {
    console.error('Error setting user cookie:', error)
    // Fallback to unencrypted if encryption fails (shouldn't happen in production)
    const asyncCookies = await cookies()
    asyncCookies.set(cookieName, cookieValue, {
      expires: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })
  }
}

export const deleteCustomCookie = async (cookieName: string) => {
  try {
    const asyncCookies = await cookies()
    await asyncCookies.delete(cookieName)
    return true
  } catch (error) {
    console.error('Error deleting custom cookie:', error)
    return false
  }
}

export const getCustomCookie = async (cookieName: string): Promise<string | null> => {
  try {
    const asyncCookies = await cookies()
    const customCookie = asyncCookies.get(cookieName)?.value
    if (customCookie) {
      return customCookie
    }
    return null
  } catch (error: any) {
    console.error('Error decrypting cookie:', error.message)
    return null
  }
}

export const setCustomerEncryptedCookie = async (cookieName: string, userData: UserCookie) => {
  const cookieValue = await encrypt(JSON.stringify(userData))
  try {
    const asyncCookies = await cookies()
    asyncCookies.set(cookieName, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 1814400, // for 21 days
    })
  } catch (error) {
    console.error('Error setting user cookie:', error)
    // Fallback to unencrypted if encryption fails (shouldn't happen in production)
    const asyncCookies = await cookies()
    asyncCookies.set(cookieName, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 1814400, // for 21 days
    })
  }
}

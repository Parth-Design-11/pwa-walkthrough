import { cookies } from 'next/headers'
import {
  SESSION_COOKIE,
  createSessionToken,
  verifySessionToken,
} from '@/server/session-crypto'

export { SESSION_COOKIE, verifySessionToken }

export async function getSessionPhone(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySessionToken(token)?.phoneNumber ?? null
}

export async function setSessionCookie(phoneNumber: string): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, createSessionToken(phoneNumber), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  })
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

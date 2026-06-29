import { createHmac, timingSafeEqual } from 'node:crypto'

export const SESSION_COOKIE = 'cw_session'

type SessionPayload = {
  phoneNumber: string
  exp: number
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!secret) throw new Error('SESSION_SECRET is not configured')
  return secret
}

function sign(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url')
}

export function createSessionToken(phoneNumber: string): string {
  const payload: SessionPayload = {
    phoneNumber,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${encoded}.${sign(encoded)}`
}

export function verifySessionToken(token: string): SessionPayload | null {
  const [encoded, signature] = token.split('.')
  if (!encoded || !signature) return null

  const expected = sign(encoded)
  try {
    const a = Buffer.from(signature)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  } catch {
    return null
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString()) as SessionPayload
    if (!payload.phoneNumber || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

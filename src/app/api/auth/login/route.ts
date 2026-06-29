import { NextResponse } from 'next/server'
import { setSessionCookie } from '@/server/session'
import { jsonError } from '@/server/api-utils'

const DEMO_PHONE = '9876543210'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { phoneNumber?: string; otp?: string }
    const phoneNumber = (body.phoneNumber ?? DEMO_PHONE).replace(/\s/g, '')
    const otp = body.otp ?? ''

    if (phoneNumber.length < 10) {
      return jsonError('Invalid phone number')
    }

    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      return jsonError('Invalid OTP')
    }

    await setSessionCookie(phoneNumber)
    return NextResponse.json({ phoneNumber })
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Login failed', 500)
  }
}

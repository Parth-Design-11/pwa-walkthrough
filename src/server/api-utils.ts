import { NextResponse } from 'next/server'
import { getSessionPhone } from '@/server/session'

export async function requireSessionPhone(): Promise<string | NextResponse> {
  const phoneNumber = await getSessionPhone()
  if (!phoneNumber) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return phoneNumber
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

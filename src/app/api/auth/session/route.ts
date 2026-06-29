import { NextResponse } from 'next/server'
import { getSessionPhone } from '@/server/session'

export async function GET() {
  const phoneNumber = await getSessionPhone()
  if (!phoneNumber) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return NextResponse.json({ phoneNumber })
}

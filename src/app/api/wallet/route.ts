import { NextResponse } from 'next/server'
import { requireSessionPhone, jsonError } from '@/server/api-utils'
import { fetchWalletForPhone } from '@/server/wallet-service'

export async function GET() {
  const phone = await requireSessionPhone()
  if (phone instanceof NextResponse) return phone

  try {
    const enterprises = await fetchWalletForPhone(phone)
    return NextResponse.json({ enterprises })
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to fetch wallet', 500)
  }
}

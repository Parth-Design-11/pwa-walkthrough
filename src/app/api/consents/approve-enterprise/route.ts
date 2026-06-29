import { NextResponse } from 'next/server'
import { requireSessionPhone, jsonError } from '@/server/api-utils'
import { approveEnterprise } from '@/server/consent-service'

export async function POST(request: Request) {
  const phone = await requireSessionPhone()
  if (phone instanceof NextResponse) return phone

  try {
    const { enterpriseId } = (await request.json()) as { enterpriseId?: string }
    if (!enterpriseId) return jsonError('enterpriseId required')
    await approveEnterprise(phone, enterpriseId)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Approve failed', 500)
  }
}

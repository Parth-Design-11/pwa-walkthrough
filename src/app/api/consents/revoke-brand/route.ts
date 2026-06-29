import { NextResponse } from 'next/server'
import { requireSessionPhone, jsonError } from '@/server/api-utils'
import { revokeBrand } from '@/server/consent-service'

export async function POST(request: Request) {
  const phone = await requireSessionPhone()
  if (phone instanceof NextResponse) return phone

  try {
    const { brandId } = (await request.json()) as { brandId?: string }
    if (!brandId) return jsonError('brandId required')
    await revokeBrand(phone, brandId)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Revoke failed', 500)
  }
}

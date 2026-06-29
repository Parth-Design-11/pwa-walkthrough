import { NextResponse } from 'next/server'
import { requireSessionPhone, jsonError } from '@/server/api-utils'
import { revokeLOB } from '@/server/consent-service'

export async function POST(request: Request) {
  const phone = await requireSessionPhone()
  if (phone instanceof NextResponse) return phone

  try {
    const { lobId } = (await request.json()) as { lobId?: string }
    if (!lobId) return jsonError('lobId required')
    await revokeLOB(phone, lobId)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Revoke failed', 500)
  }
}

import { NextResponse } from 'next/server'
import { requireSessionPhone, jsonError } from '@/server/api-utils'
import { grantLOB } from '@/server/consent-service'

export async function POST(request: Request) {
  const phone = await requireSessionPhone()
  if (phone instanceof NextResponse) return phone

  try {
    const { lobId, channels } = (await request.json()) as { lobId?: string; channels?: string[] }
    if (!lobId) return jsonError('lobId required')
    await grantLOB(phone, lobId, channels ?? ['SMS'])
    return NextResponse.json({ ok: true })
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Grant failed', 500)
  }
}

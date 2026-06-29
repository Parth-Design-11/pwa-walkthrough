import { NextResponse } from 'next/server'
import { requireSessionPhone, jsonError } from '@/server/api-utils'
import { updateChannels } from '@/server/consent-service'

export async function PATCH(request: Request) {
  const phone = await requireSessionPhone()
  if (phone instanceof NextResponse) return phone

  try {
    const { lobId, channels } = (await request.json()) as { lobId?: string; channels?: string[] }
    if (!lobId || !channels) return jsonError('lobId and channels required')
    await updateChannels(phone, lobId, channels)
    return NextResponse.json({ ok: true })
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Update failed', 500)
  }
}

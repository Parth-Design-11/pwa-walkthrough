import { NextResponse } from 'next/server'
import { requireSessionPhone, jsonError } from '@/server/api-utils'

export async function POST(request: Request) {
  const phone = await requireSessionPhone()
  if (phone instanceof NextResponse) return phone

  try {
    const { messages } = (await request.json()) as {
      messages?: { role: string; content: string }[]
    }

    if (!messages?.length) {
      return jsonError('messages required')
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !anonKey) {
      return jsonError('Supabase not configured', 500)
    }

    const res = await fetch(`${supabaseUrl}/functions/v1/agent-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ messages, phoneNumber: phone }),
    })

    const data = await res.json()
    if (!res.ok) {
      return jsonError(data.error ?? 'Agent request failed', res.status)
    }

    return NextResponse.json(data)
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Agent failed', 500)
  }
}

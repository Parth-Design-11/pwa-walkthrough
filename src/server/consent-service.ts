import { getSupabaseAdmin } from '@/server/supabase-admin'
import { fetchWalletForPhone } from '@/server/wallet-service'

const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export async function grantLOB(phoneNumber: string, lobId: string, channels: string[]) {
  const supabase = getSupabaseAdmin()
  const now = new Date()
  const validTill = new Date(now.getTime() + 365 * 3 * 24 * 60 * 60 * 1000)
  const { error } = await supabase.from('user_consents').upsert(
    {
      phone_number: phoneNumber,
      lob_id: lobId,
      consent_enabled: true,
      consent_date: fmtDate(now),
      valid_till: fmtDate(validTill),
      preferred_channels: channels,
    },
    { onConflict: 'phone_number,lob_id' },
  )
  if (error) throw error
}

export async function revokeLOB(phoneNumber: string, lobId: string) {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('user_consents')
    .update({ consent_enabled: false, preferred_channels: [] })
    .eq('phone_number', phoneNumber)
    .eq('lob_id', lobId)
  if (error) throw error
}

export async function updateChannels(phoneNumber: string, lobId: string, channels: string[]) {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('user_consents')
    .update({ preferred_channels: channels })
    .eq('phone_number', phoneNumber)
    .eq('lob_id', lobId)
  if (error) throw error
}

export async function approveEnterprise(phoneNumber: string, enterpriseId: string) {
  const enterprises = await fetchWalletForPhone(phoneNumber)
  const ent = enterprises.find((e) => e.id === enterpriseId)
  if (!ent) return
  const lobIds = ent.brands.flatMap((b) => b.lobs.map((l) => l.id))
  for (const lobId of lobIds) {
    await grantLOB(phoneNumber, lobId, ['SMS'])
  }
}

export async function revokeEnterprise(phoneNumber: string, enterpriseId: string) {
  const enterprises = await fetchWalletForPhone(phoneNumber)
  const ent = enterprises.find((e) => e.id === enterpriseId)
  if (!ent) return
  for (const lobId of ent.brands.flatMap((b) => b.lobs.map((l) => l.id))) {
    await revokeLOB(phoneNumber, lobId)
  }
}

export async function revokeBrand(phoneNumber: string, brandId: string) {
  const enterprises = await fetchWalletForPhone(phoneNumber)
  const brand = enterprises.flatMap((e) => e.brands).find((b) => b.id === brandId)
  if (!brand) return
  for (const lob of brand.lobs) {
    await revokeLOB(phoneNumber, lob.id)
  }
}

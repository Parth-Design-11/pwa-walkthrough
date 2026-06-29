import { resolveLogoUrl } from '@/lib/logoResolver'
import { getSupabaseAdmin } from '@/server/supabase-admin'
import type { Brand, Enterprise } from '@/server/wallet-types'

function computeStatus(brands: Brand[]): { status: Enterprise['status']; statusLabel: string } {
  const allLobs = brands.flatMap((b) => b.lobs)
  const hasActive = allLobs.some((l) => l.consentEnabled)
  const allRevoked = allLobs.every((l) => !l.consentEnabled)

  if (allRevoked && allLobs.length > 0) {
    const hadConsent = allLobs.some((l) => l.consentDate)
    if (!hadConsent) return { status: 'pending', statusLabel: 'Pending' }
    return { status: 'revoked', statusLabel: 'Revoked' }
  }

  if (hasActive) return { status: 'active', statusLabel: 'Active' }
  return { status: 'pending', statusLabel: 'Pending' }
}

export async function fetchWalletForPhone(phoneNumber: string): Promise<Enterprise[]> {
  const supabase = getSupabaseAdmin()

  const [{ data: entData, error: entErr }, { data: brandData, error: brandErr }, { data: lobData, error: lobErr }, { data: consentData, error: consentErr }] =
    await Promise.all([
      supabase.from('enterprises').select('*'),
      supabase.from('brands').select('*'),
      supabase.from('lobs').select('*'),
      supabase.from('user_consents').select('*').eq('phone_number', phoneNumber),
    ])

  if (entErr) throw entErr
  if (brandErr) throw brandErr
  if (lobErr) throw lobErr
  if (consentErr) throw consentErr

  const consentMap = new Map<string, (typeof consentData)[number]>()
  ;(consentData ?? []).forEach((c) => consentMap.set(c.lob_id, c))

  return (entData ?? []).map((ent) => {
    const entBrands = (brandData ?? []).filter((b) => b.enterprise_id === ent.id)
    const brands: Brand[] = entBrands.map((b) => {
      const bLobs = (lobData ?? []).filter((l) => l.brand_id === b.id)
      const lobs = bLobs.map((l) => {
        const consent = consentMap.get(l.id)
        return {
          id: l.id,
          name: l.name,
          logo: resolveLogoUrl(l.logo_url),
          consentEnabled: consent?.consent_enabled ?? false,
          consentDate: consent?.consent_date ?? '',
          validTill: consent?.valid_till ?? '',
          preferredChannels: consent?.preferred_channels ?? [],
          availableChannels: l.available_channels ?? ['SMS', 'Voice', 'RCS'],
          perks: l.perks ?? [],
          consentId: consent?.id,
        }
      })
      return {
        id: b.id,
        name: b.name,
        category: b.category ?? '',
        logo: resolveLogoUrl(b.logo_url),
        lobs,
      }
    })

    const allLobs = brands.flatMap((b) => b.lobs)
    const { status, statusLabel } = computeStatus(brands)

    return {
      id: ent.id,
      name: ent.name,
      logo: resolveLogoUrl(ent.logo_url),
      industry: ent.industry,
      tags: (ent.tags as { icon: string; label: string }[]) ?? [],
      contextInfo: ent.context_info ?? '',
      status,
      statusLabel,
      activeConsents: allLobs.filter((l) => l.consentEnabled).length,
      revokedConsents: allLobs.filter((l) => !l.consentEnabled).length,
      brands,
    }
  })
}

export interface LOB {
  id: string
  name: string
  logo: string
  consentEnabled: boolean
  consentDate: string
  validTill: string
  preferredChannels: string[]
  availableChannels: string[]
  perks: string[]
  consentId?: string
}

export interface Brand {
  id: string
  name: string
  category: string
  logo: string
  lobs: LOB[]
}

export interface Enterprise {
  id: string
  name: string
  logo: string
  industry: string
  tags: { icon: string; label: string }[]
  contextInfo: string
  status: 'active' | 'pending' | 'revoked'
  statusLabel: string
  activeConsents: number
  revokedConsents: number
  brands: Brand[]
}

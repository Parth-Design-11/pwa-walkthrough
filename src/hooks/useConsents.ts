import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { resolveLogoUrl } from '@/lib/logoResolver';

// Types matching the UI's existing shape
export interface LOB {
  id: string;
  name: string;
  logo: string;
  consentEnabled: boolean;
  consentDate: string;
  validTill: string;
  preferredChannels: string[];
  availableChannels: string[];
  perks: string[];
  consentId?: string; // user_consents row id
}

export interface Brand {
  id: string;
  name: string;
  category: string;
  logo: string;
  lobs: LOB[];
}

export interface Enterprise {
  id: string;
  name: string;
  logo: string;
  industry: string;
  tags: { icon: string; label: string }[];
  contextInfo: string;
  status: 'active' | 'pending' | 'revoked';
  statusLabel: string;
  activeConsents: number;
  revokedConsents: number;
  brands: Brand[];
}

interface RawRow {
  enterprise_id: string;
  enterprise_name: string;
  enterprise_logo: string;
  enterprise_industry: string;
  enterprise_tags: any;
  enterprise_context_info: string;
  brand_id: string;
  brand_name: string;
  brand_category: string;
  brand_logo: string;
  lob_id: string;
  lob_name: string;
  lob_logo: string;
  lob_available_channels: string[];
  lob_perks: string[];
  consent_id: string | null;
  consent_enabled: boolean | null;
  consent_date: string | null;
  valid_till: string | null;
  preferred_channels: string[] | null;
}

function computeStatus(brands: Brand[]): { status: Enterprise['status']; statusLabel: string } {
  const allLobs = brands.flatMap(b => b.lobs);
  const hasActive = allLobs.some(l => l.consentEnabled);
  const allRevoked = allLobs.every(l => !l.consentEnabled);

  if (allRevoked && allLobs.length > 0) {
    const hadConsent = allLobs.some(l => l.consentDate);
    if (!hadConsent) return { status: 'pending', statusLabel: 'Pending' };
    return { status: 'revoked', statusLabel: 'Revoked' };
  }

  if (hasActive) {
    return { status: 'active', statusLabel: 'Active' };
  }

  return { status: 'pending', statusLabel: 'Pending' };
}

export function useConsents(phoneNumber: string) {
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!phoneNumber) return;
    if (!silent) setLoading(true);
    setError(null);

    try {
      // Fetch all enterprises → brands → lobs with user's consent data
      const { data: entData, error: entErr } = await supabase
        .from('enterprises')
        .select('*');
      if (entErr) throw entErr;

      const { data: brandData, error: brandErr } = await supabase
        .from('brands')
        .select('*');
      if (brandErr) throw brandErr;

      const { data: lobData, error: lobErr } = await supabase
        .from('lobs')
        .select('*');
      if (lobErr) throw lobErr;

      const { data: consentData, error: consentErr } = await supabase
        .from('user_consents')
        .select('*')
        .eq('phone_number', phoneNumber);
      if (consentErr) throw consentErr;

      // Build consent lookup by lob_id
      const consentMap = new Map<string, any>();
      (consentData || []).forEach((c: any) => consentMap.set(c.lob_id, c));

      // Build hierarchical structure
      const result: Enterprise[] = (entData || []).map((ent: any) => {
        const entBrands = (brandData || []).filter((b: any) => b.enterprise_id === ent.id);
        const brands: Brand[] = entBrands.map((b: any) => {
          const bLobs = (lobData || []).filter((l: any) => l.brand_id === b.id);
          const lobs: LOB[] = bLobs.map((l: any) => {
            const consent = consentMap.get(l.id);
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
            };
          });
          return {
            id: b.id,
            name: b.name,
            category: b.category ?? '',
            logo: resolveLogoUrl(b.logo_url),
            lobs,
          };
        });

        const allLobs = brands.flatMap(b => b.lobs);
        const { status, statusLabel } = computeStatus(brands);

        return {
          id: ent.id,
          name: ent.name,
          logo: resolveLogoUrl(ent.logo_url),
          industry: ent.industry,
          tags: (ent.tags as any[]) ?? [],
          contextInfo: ent.context_info ?? '',
          status,
          statusLabel,
          activeConsents: allLobs.filter(l => l.consentEnabled).length,
          revokedConsents: allLobs.filter(l => !l.consentEnabled).length,
          brands,
        };
      });

      setEnterprises(result);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch consents');
    } finally {
      setLoading(false);
    }
  }, [phoneNumber]);

  useEffect(() => {
    fetchData();

    // Subscribe to realtime changes on user_consents so webhook updates auto-refresh
    const channel = supabase
      .channel('user-consents-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_consents',
          filter: `phone_number=eq.${phoneNumber}`,
        },
        () => {
          fetchData(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchData, phoneNumber]);

  // Revoke a single LOB consent
  const revokeLOB = useCallback(async (lobId: string) => {
    const { error } = await supabase
      .from('user_consents')
      .update({ consent_enabled: false, preferred_channels: [] })
      .eq('phone_number', phoneNumber)
      .eq('lob_id', lobId);
    if (error) throw error;
    await fetchData(true);
  }, [phoneNumber, fetchData]);

  // Grant consent for a LOB
  const grantLOB = useCallback(async (lobId: string, channels: string[]) => {
    // Upsert: insert or update
    const { error } = await supabase
      .from('user_consents')
      .upsert({
        phone_number: phoneNumber,
        lob_id: lobId,
        consent_enabled: true,
        consent_date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        valid_till: new Date(Date.now() + 365 * 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        preferred_channels: channels,
      }, { onConflict: 'phone_number,lob_id' });
    if (error) throw error;
    await fetchData(true);
  }, [phoneNumber, fetchData]);

  // Update preferred channels for a LOB
  const updateChannels = useCallback(async (lobId: string, channels: string[]) => {
    const { error } = await supabase
      .from('user_consents')
      .update({ preferred_channels: channels })
      .eq('phone_number', phoneNumber)
      .eq('lob_id', lobId);
    if (error) throw error;
    await fetchData(true);
  }, [phoneNumber, fetchData]);

  // Bulk revoke all LOBs for an enterprise
  const revokeEnterprise = useCallback(async (enterpriseId: string) => {
    const ent = enterprises.find(e => e.id === enterpriseId);
    if (!ent) return;
    const lobIds = ent.brands.flatMap(b => b.lobs.map(l => l.id));
    for (const lobId of lobIds) {
      await supabase
        .from('user_consents')
        .update({ consent_enabled: false, preferred_channels: [] })
        .eq('phone_number', phoneNumber)
        .eq('lob_id', lobId);
    }
    await fetchData(true);
  }, [phoneNumber, enterprises, fetchData]);

  // Bulk approve all LOBs for an enterprise
  const approveEnterprise = useCallback(async (enterpriseId: string) => {
    const ent = enterprises.find(e => e.id === enterpriseId);
    if (!ent) return;
    const lobIds = ent.brands.flatMap(b => b.lobs.map(l => l.id));
    for (const lobId of lobIds) {
      await supabase
        .from('user_consents')
        .upsert({
          phone_number: phoneNumber,
          lob_id: lobId,
          consent_enabled: true,
          consent_date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          valid_till: new Date(Date.now() + 365 * 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          preferred_channels: ['SMS'],
        }, { onConflict: 'phone_number,lob_id' });
    }
    await fetchData(true);
  }, [phoneNumber, enterprises, fetchData]);

  // Revoke all LOBs for a brand
  const revokeBrand = useCallback(async (brandId: string) => {
    const brand = enterprises.flatMap(e => e.brands).find(b => b.id === brandId);
    if (!brand) return;
    for (const lob of brand.lobs) {
      await supabase
        .from('user_consents')
        .update({ consent_enabled: false, preferred_channels: [] })
        .eq('phone_number', phoneNumber)
        .eq('lob_id', lob.id);
    }
    await fetchData(true);
  }, [phoneNumber, enterprises, fetchData]);

  return {
    enterprises,
    loading,
    error,
    refetch: fetchData,
    revokeLOB,
    grantLOB,
    updateChannels,
    revokeEnterprise,
    approveEnterprise,
    revokeBrand,
  };
}

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

export interface TherapistCredential {
  id: string;
  therapist_user_id: string;
  license_type: string;
  license_number: string;
  license_state: string;
  license_expiry: string | null;
  degree: string | null;
  institution: string | null;
  graduation_year: number | null;
  insurance_provider: string | null;
  additional_certifications: string[];
  document_urls: string[];
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  submitted_at: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

// Admin hook for managing all credentials
export function useAdminCredentials() {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const [credentials, setCredentials] = useState<(TherapistCredential & { therapist?: { nickname: string | null; email: string } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const fetchAllCredentials = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('therapist_credentials')
        .select('*')
        .order('submitted_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      // Enrich with therapist profile info
      const rows = data || [];
      const people = new Map<string, { nickname: string | null; email: string }>();
      for (let i = 0; i < rows.length; i += 100) {
        const { data: found } = await supabase.from('profiles').select('id, nickname, email').in('id', rows.slice(i, i + 100).map((c) => c.therapist_user_id));
        (found ?? []).forEach((p) => people.set(p.id, p));
      }
      setCredentials(rows.map((cred) => ({ ...cred, therapist: people.get(cred.therapist_user_id) }) as TherapistCredential & { therapist?: { nickname: string | null; email: string } }));
      setFailed(false);
    } catch (err: any) {
      console.error('Error fetching credentials:', err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchAllCredentials();
  }, [fetchAllCredentials]);

  const approveCredential = async (credentialId: string, reviewerId: string) => {
    try {
      // Get credential to find therapist_user_id
      const cred = credentials.find(c => c.id === credentialId);
      if (!cred) throw new Error('Credential not found');

      // Update credential status
      const { error: credError } = await supabase
        .from('therapist_credentials')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: reviewerId,
          rejection_reason: null,
        })
        .eq('id', credentialId);

      if (credError) throw credError;

      // Promote pending profile fields to live and set therapist as verified
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('therapist_avatar_url_pending, government_id_url_pending, license_number_pending, licensing_body_pending, professional_title_pending')
        .eq('id', cred.therapist_user_id)
        .maybeSingle();

      const promo: Record<string, any> = { therapist_verified: true };
      if (currentProfile?.therapist_avatar_url_pending) {
        promo.therapist_avatar_url = currentProfile.therapist_avatar_url_pending;
        promo.therapist_avatar_url_pending = null;
      }
      if (currentProfile?.government_id_url_pending) {
        promo.government_id_url = currentProfile.government_id_url_pending;
        promo.government_id_url_pending = null;
      }
      if (currentProfile?.license_number_pending) {
        promo.license_number = currentProfile.license_number_pending;
        promo.license_number_pending = null;
      }
      if (currentProfile?.licensing_body_pending) {
        promo.licensing_body = currentProfile.licensing_body_pending;
        promo.licensing_body_pending = null;
      }
      if (currentProfile?.professional_title_pending) {
        promo.professional_title = currentProfile.professional_title_pending;
        promo.professional_title_pending = null;
      }

      const { error: profileError } = await supabase
        .from('profiles')
        .update(promo as never)
        .eq('id', cred.therapist_user_id);

      if (profileError) throw profileError;

      // Send approval notification email
      try {
        await supabase.functions.invoke('send-credential-notification', {
          body: {
            type: 'credential_approved',
            therapistId: cred.therapist_user_id,
          },
        });
      } catch (emailErr) {
        console.error('Failed to send approval email:', emailErr);
        // Don't fail the whole operation if email fails
      }

      await fetchAllCredentials();
      toast({
        title: t('credentials.toastApprovedTitle'),
        description: t('credentials.toastApprovedDescription'),
      });
      return { success: true };
    } catch (err: any) {
      console.error('Error approving credential:', err);
      toast({
        title: t('credentials.error'),
        description: err.message || t('credentials.toastApproveFailedDescription'),
        variant: 'destructive',
      });
      return { success: false };
    }
  };

  const rejectCredential = async (credentialId: string, reviewerId: string, reason: string) => {
    try {
      // Get credential to find therapist_user_id
      const cred = credentials.find(c => c.id === credentialId);
      if (!cred) throw new Error('Credential not found');

      const { error } = await supabase
        .from('therapist_credentials')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          reviewed_by: reviewerId,
          rejection_reason: reason,
        })
        .eq('id', credentialId);

      if (error) throw error;

      // Send rejection notification email with reason
      try {
        await supabase.functions.invoke('send-credential-notification', {
          body: {
            type: 'credential_rejected',
            therapistId: cred.therapist_user_id,
            rejectionReason: reason,
          },
        });
      } catch (emailErr) {
        console.error('Failed to send rejection email:', emailErr);
        // Don't fail the whole operation if email fails
      }

      await fetchAllCredentials();
      toast({
        title: t('credentials.toastRejectedTitle'),
        description: t('credentials.toastRejectedDescription'),
      });
      return { success: true };
    } catch (err: any) {
      console.error('Error rejecting credential:', err);
      toast({
        title: t('credentials.error'),
        description: err.message || t('credentials.toastRejectFailedDescription'),
        variant: 'destructive',
      });
      return { success: false };
    }
  };

  // Generate signed URL for secure document access (1 hour expiry)
  const getSignedDocumentUrl = useCallback(async (filePath: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase.storage
        .from('therapist-credentials')
        .createSignedUrl(filePath, 3600); // 1 hour expiry

      if (error) throw error;
      return data.signedUrl;
    } catch (err: any) {
      console.error('Error generating signed URL:', err);
      return null;
    }
  }, []);

  return {
    credentials,
    loading,
    failed,
    approveCredential,
    rejectCredential,
    refreshCredentials: fetchAllCredentials,
    getSignedDocumentUrl,
  };
}

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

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

export interface CredentialFormData {
  license_type: string;
  license_number: string;
  license_state: string;
  license_expiry?: string;
  degree?: string;
  institution?: string;
  graduation_year?: number;
  insurance_provider?: string;
  additional_certifications?: string[];
}

export function useTherapistCredentials() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [credential, setCredential] = useState<TherapistCredential | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchCredential = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('therapist_credentials')
        .select('*')
        .eq('therapist_user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setCredential(data as TherapistCredential | null);
    } catch (err: any) {
      console.error('Error fetching credentials:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCredential();
  }, [fetchCredential]);

  const saveCredential = async (data: CredentialFormData) => {
    if (!user) return { success: false };
    
    setSaving(true);
    try {
      if (credential) {
        // Update existing
        const { error } = await supabase
          .from('therapist_credentials')
          .update({
            ...data,
            updated_at: new Date().toISOString(),
          })
          .eq('id', credential.id);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('therapist_credentials')
          .insert({
            therapist_user_id: user.id,
            ...data,
            status: 'draft',
          });

        if (error) throw error;
      }

      await fetchCredential();
      toast({
        title: 'Credentials saved',
        description: 'Your credentials have been saved as a draft.',
      });
      return { success: true };
    } catch (err: any) {
      console.error('Error saving credentials:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to save credentials.',
        variant: 'destructive',
      });
      return { success: false };
    } finally {
      setSaving(false);
    }
  };

  const submitForReview = async () => {
    if (!credential) return { success: false };

    setSaving(true);
    try {
      const { error } = await supabase
        .from('therapist_credentials')
        .update({
          status: 'pending',
          submitted_at: new Date().toISOString(),
        })
        .eq('id', credential.id);

      if (error) throw error;

      await fetchCredential();
      toast({
        title: 'Submitted for review',
        description: 'Your credentials have been submitted. We\'ll review them soon.',
      });
      return { success: true };
    } catch (err: any) {
      console.error('Error submitting credentials:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to submit credentials.',
        variant: 'destructive',
      });
      return { success: false };
    } finally {
      setSaving(false);
    }
  };

  const uploadDocument = async (file: File): Promise<string | null> => {
    if (!user) return null;

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast({
        title: 'File too large',
        description: 'Maximum file size is 5MB.',
        variant: 'destructive',
      });
      return null;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a JPG, PNG, WebP, or PDF file.',
        variant: 'destructive',
      });
      return null;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('therapist-credentials')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Update document_urls in credential (store path only, not URL)
      if (credential) {
        const newUrls = [...(credential.document_urls || []), fileName];
        await supabase
          .from('therapist_credentials')
          .update({ document_urls: newUrls })
          .eq('id', credential.id);
        await fetchCredential();
      }

      toast({
        title: 'Document uploaded',
        description: 'Your document has been uploaded successfully.',
      });

      return fileName;
    } catch (err: any) {
      console.error('Error uploading document:', err);
      toast({
        title: 'Upload failed',
        description: err.message || 'Failed to upload document.',
        variant: 'destructive',
      });
      return null;
    } finally {
      setUploading(false);
    }
  };

  const removeDocument = async (filePath: string) => {
    if (!credential) return;

    try {
      await supabase.storage
        .from('therapist-credentials')
        .remove([filePath]);

      const newUrls = credential.document_urls.filter(url => url !== filePath);
      await supabase
        .from('therapist_credentials')
        .update({ document_urls: newUrls })
        .eq('id', credential.id);

      await fetchCredential();
      toast({
        title: 'Document removed',
        description: 'The document has been removed.',
      });
    } catch (err: any) {
      console.error('Error removing document:', err);
      toast({
        title: 'Error',
        description: 'Failed to remove document.',
        variant: 'destructive',
      });
    }
  };

  // Generate signed URL for secure document access (1 hour expiry)
  const getSignedDocumentUrl = async (filePath: string): Promise<string | null> => {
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
  };

  return {
    credential,
    loading,
    saving,
    uploading,
    saveCredential,
    submitForReview,
    uploadDocument,
    removeDocument,
    refreshCredential: fetchCredential,
    getSignedDocumentUrl,
  };
}

// Admin hook for managing all credentials
export function useAdminCredentials() {
  const { toast } = useToast();
  const [credentials, setCredentials] = useState<(TherapistCredential & { therapist?: { nickname: string | null; email: string } })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAllCredentials = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('therapist_credentials')
        .select('*')
        .order('submitted_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      // Enrich with therapist profile info
      const enriched = [];
      for (const cred of data || []) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('nickname, email')
          .eq('id', cred.therapist_user_id)
          .single();

        enriched.push({
          ...cred,
          therapist: profile || undefined,
        } as TherapistCredential & { therapist?: { nickname: string | null; email: string } });
      }

      setCredentials(enriched);
    } catch (err: any) {
      console.error('Error fetching credentials:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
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
        title: 'Credential approved',
        description: 'The therapist has been verified and notified via email.',
      });
      return { success: true };
    } catch (err: any) {
      console.error('Error approving credential:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to approve credential.',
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
        title: 'Credential rejected',
        description: 'The therapist has been notified via email with the rejection reason.',
      });
      return { success: true };
    } catch (err: any) {
      console.error('Error rejecting credential:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to reject credential.',
        variant: 'destructive',
      });
      return { success: false };
    }
  };

  // Generate signed URL for secure document access (1 hour expiry)
  const getSignedDocumentUrl = async (filePath: string): Promise<string | null> => {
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
  };

  return {
    credentials,
    loading,
    approveCredential,
    rejectCredential,
    refreshCredentials: fetchAllCredentials,
    getSignedDocumentUrl,
  };
}

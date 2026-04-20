import { useState, useEffect } from 'react';
import { FileText, Upload, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTherapistCredentials, CredentialFormData } from '@/hooks/useTherapistCredentials';
import { useTranslation } from 'react-i18next';
import { LICENSE_OPTIONS } from '@/config/therapistLicenseTypes';

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
  'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
  'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
  'Wisconsin', 'Wyoming', 'District of Columbia',
  // International
  'United Kingdom', 'Canada', 'Australia', 'Other',
];

interface CredentialSubmissionFormProps {
  onSubmitSuccess?: () => void;
}

export function CredentialSubmissionForm({ onSubmitSuccess }: CredentialSubmissionFormProps) {
  const { t } = useTranslation('therapist');
  const {
    credential,
    loading,
    saving,
    uploading,
    saveCredential,
    submitForReview,
    uploadDocument,
    removeDocument,
  } = useTherapistCredentials();

  const [formData, setFormData] = useState<CredentialFormData>({
    license_type: '',
    license_number: '',
    license_state: '',
    license_expiry: '',
    degree: '',
    institution: '',
    graduation_year: undefined,
    insurance_provider: '',
    additional_certifications: [],
  });

  const [certInput, setCertInput] = useState('');

  // Load existing data
  useEffect(() => {
    if (credential) {
      setFormData({
        license_type: credential.license_type || '',
        license_number: credential.license_number || '',
        license_state: credential.license_state || '',
        license_expiry: credential.license_expiry || '',
        degree: credential.degree || '',
        institution: credential.institution || '',
        graduation_year: credential.graduation_year || undefined,
        insurance_provider: credential.insurance_provider || '',
        additional_certifications: credential.additional_certifications || [],
      });
    }
  }, [credential]);

  const handleSave = async () => {
    await saveCredential(formData);
  };

  const handleSubmit = async () => {
    // First save, then submit
    const saveResult = await saveCredential(formData);
    if (saveResult.success) {
      const submitResult = await submitForReview();
      if (submitResult.success) {
        onSubmitSuccess?.();
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadDocument(file);
    }
  };

  const addCertification = () => {
    if (certInput.trim()) {
      setFormData(prev => ({
        ...prev,
        additional_certifications: [...(prev.additional_certifications || []), certInput.trim()],
      }));
      setCertInput('');
    }
  };

  const removeCertification = (index: number) => {
    setFormData(prev => ({
      ...prev,
      additional_certifications: prev.additional_certifications?.filter((_, i) => i !== index) || [],
    }));
  };

  const isFormValid = formData.license_type && formData.license_number && formData.license_state;
  const canSubmit = isFormValid && credential?.status !== 'pending' && credential?.status !== 'approved';
  const isPending = credential?.status === 'pending';
  const isApproved = credential?.status === 'approved';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Professional License */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Professional License</CardTitle>
          <CardDescription>
            Enter your primary professional license information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="license_type">License Type *</Label>
              <Select
                value={formData.license_type}
                onValueChange={(val) => setFormData(prev => ({ ...prev, license_type: val }))}
                disabled={isApproved}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select license type" />
                </SelectTrigger>
                <SelectContent>
                  {LICENSE_OPTIONS.map((opt) =>
                    opt.isHeader ? (
                      <div
                        key={opt.value}
                        className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground select-none"
                      >
                        {opt.value}
                      </div>
                    ) : (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.value}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="license_number">License Number *</Label>
              <Input
                id="license_number"
                value={formData.license_number}
                onChange={(e) => setFormData(prev => ({ ...prev, license_number: e.target.value }))}
                placeholder="e.g., MFT12345"
                disabled={isApproved}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="license_state">State/Region *</Label>
              <Select
                value={formData.license_state}
                onValueChange={(val) => setFormData(prev => ({ ...prev, license_state: val }))}
                disabled={isApproved}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select state/region" />
                </SelectTrigger>
                <SelectContent>
                  {US_STATES.map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="license_expiry">Expiration Date</Label>
              <Input
                id="license_expiry"
                type="date"
                value={formData.license_expiry || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, license_expiry: e.target.value }))}
                disabled={isApproved}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Education</CardTitle>
          <CardDescription>
            Your highest relevant degree
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="degree">Degree</Label>
              <Input
                id="degree"
                value={formData.degree || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, degree: e.target.value }))}
                placeholder="e.g., Master of Arts"
                disabled={isApproved}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="institution">Institution</Label>
              <Input
                id="institution"
                value={formData.institution || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, institution: e.target.value }))}
                placeholder="e.g., Stanford University"
                disabled={isApproved}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="graduation_year">Graduation Year</Label>
              <Input
                id="graduation_year"
                type="number"
                min={1950}
                max={new Date().getFullYear()}
                value={formData.graduation_year || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, graduation_year: parseInt(e.target.value) || undefined }))}
                placeholder="e.g., 2018"
                disabled={isApproved}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insurance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Malpractice Insurance</CardTitle>
          <CardDescription>
            Optional but recommended
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="insurance_provider">Insurance Provider</Label>
            <Input
              id="insurance_provider"
              value={formData.insurance_provider || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, insurance_provider: e.target.value }))}
              placeholder="e.g., HPSO, Proliability"
              disabled={isApproved}
            />
          </div>
        </CardContent>
      </Card>

      {/* Additional Certifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Additional Certifications</CardTitle>
          <CardDescription>
            Add any additional certifications or training
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={certInput}
              onChange={(e) => setCertInput(e.target.value)}
              placeholder="e.g., EMDR Certified, CBT Specialist"
              disabled={isApproved}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCertification())}
            />
            <Button
              type="button"
              variant="outline"
              onClick={addCertification}
              disabled={isApproved || !certInput.trim()}
            >
              Add
            </Button>
          </div>

          {formData.additional_certifications && formData.additional_certifications.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.additional_certifications.map((cert, index) => (
                <div
                  key={index}
                  className="flex items-center gap-1 px-3 py-1 bg-secondary rounded-full text-sm"
                >
                  <span>{cert}</span>
                  {!isApproved && (
                    <button
                      type="button"
                      onClick={() => removeCertification(index)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document Upload */}
      {credential && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Supporting Documents</CardTitle>
            <CardDescription>
              Upload copies of your license, degree, or insurance certificate (max 5MB each)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!isApproved && (
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <input
                  type="file"
                  id="document-upload"
                  className="hidden"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
                <label
                  htmlFor="document-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  {uploading ? (
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  ) : (
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  )}
                  <span className="text-sm text-muted-foreground">
                    {uploading ? 'Uploading...' : 'Click to upload or drag and drop'}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    JPG, PNG, WebP, or PDF up to 5MB
                  </span>
                </label>
              </div>
            )}

            {credential.document_urls && credential.document_urls.length > 0 && (
              <div className="space-y-2">
                {credential.document_urls.map((url, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm truncate max-w-[200px]">
                        {url.split('/').pop()}
                      </span>
                    </div>
                    {!isApproved && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDocument(url)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="outline"
          onClick={handleSave}
          disabled={saving || isPending || isApproved}
          className="flex-1"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Draft'
          )}
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!canSubmit || saving}
          className="flex-1"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : isPending ? (
            'Awaiting Review'
          ) : isApproved ? (
            'Approved'
          ) : (
            'Submit for Review'
          )}
        </Button>
      </div>
    </div>
  );
}

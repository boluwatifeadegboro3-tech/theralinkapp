import { useEffect, useState } from 'react';
import { UserCircle, ShieldCheck, Stethoscope, CalendarClock, FileCheck2, Lock, AlertCircle, Loader2, Upload, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useProfileAutosave, SavedChip } from '@/hooks/useProfileAutosave';

const DAYS: Array<[string, string]> = [
  ['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'], ['thu', 'Thu'],
  ['fri', 'Fri'], ['sat', 'Sat'], ['sun', 'Sun'],
];
const WINDOWS: Array<[string, string]> = [
  ['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening'],
];
const CLIENT_TYPES = ['Adults', 'Teenagers', 'Children', 'Couples', 'Families', 'Students', 'Professionals', 'Older adults'];
const STYLE_DESCRIPTORS = ['Collaborative', 'Compassionate', 'Practical', 'Reflective', 'Structured', 'Warm', 'Direct', 'Playful'];

/**
 * TherapistProfileView — the single source of truth for a therapist's
 * professional information. Sensitive edits (headshot, license number,
 * licensing body, professional title, government ID) route through a
 * verification queue by writing to `*_pending` columns and inserting a
 * `therapist_credentials` review row; non-sensitive edits save immediately.
 */

const SENSITIVE_FIELDS = new Set(['therapist_avatar_url', 'license_number', 'licensing_body', 'professional_title', 'government_id_url']);

type ProfileRow = Record<string, any>;

async function uploadTo(bucket: string, userId: string, file: File) {
  const ext = file.name.split('.').pop() || 'bin';
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
  if (error) throw error;
  if (bucket === 'therapist-public-photos') {
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }
  return path; // private buckets store path
}

function Section({ value, icon: Icon, title, subtitle, children }: any) {
  return (
    <AccordionItem value={value} className="rounded-xl border border-border bg-card px-4">
      <AccordionTrigger className="py-4 hover:no-underline">
        <div className="flex items-start gap-3 text-left">
          <Icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <div>
            <div className="text-sm font-semibold text-foreground">{title}</div>
            {subtitle && <div className="text-xs text-muted-foreground mt-0.5">{subtitle}</div>}
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pb-4 space-y-4">{children}</AccordionContent>
    </AccordionItem>
  );
}

function SensitiveNote() {
  return (
    <div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-amber-800">
      <Lock className="h-3.5 w-3.5 mt-0.5 shrink-0" />
      <span>Changes to this field are reviewed before they become public. Your current information stays live until approved.</span>
    </div>
  );
}

export function TherapistProfileView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileRow>({});
  const [creds, setCreds] = useState<any | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: p }, { data: c }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('therapist_credentials').select('*').eq('therapist_user_id', user.id).order('submitted_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      setProfile(p || {});
      setCreds(c);
      setLoading(false);
    })();
  }, [user]);

  const set = (k: string, v: any) => setProfile((p) => ({ ...p, [k]: v }));

  const toggleInArr = (k: string, v: string) => {
    setProfile((p) => {
      const cur: string[] = Array.isArray(p[k]) ? p[k] : [];
      const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      return { ...p, [k]: next };
    });
  };

  const toggleWindow = (day: string, win: string) => {
    setProfile((p) => {
      const cur: Record<string, string[]> = (p.availability_windows && typeof p.availability_windows === 'object') ? { ...p.availability_windows } : {};
      const list = cur[day] || [];
      cur[day] = list.includes(win) ? list.filter((x) => x !== win) : [...list, win];
      return { ...p, availability_windows: cur };
    });
  };

  // Autosave streams for each non-sensitive section — write only the section's keys.
  const availStatus = useProfileAutosave(user?.id, {
    therapist_hourly_rate: profile.therapist_hourly_rate ?? null,
    therapist_currency: profile.therapist_currency ?? null,
    therapist_available: !!profile.therapist_available,
    session_length_minutes: profile.session_length_minutes ?? null,
    timezone: profile.timezone ?? null,
    response_time_hours: profile.response_time_hours ?? null,
    session_formats: Array.isArray(profile.session_formats) ? profile.session_formats : [],
    availability_windows: profile.availability_windows ?? {},
  }, [
    profile.therapist_hourly_rate, profile.therapist_currency, profile.therapist_available,
    profile.session_length_minutes, profile.timezone, profile.response_time_hours,
    profile.session_formats, profile.availability_windows,
  ]);

  const fitStatus = useProfileAutosave(user?.id, {
    public_client_types: Array.isArray(profile.public_client_types) ? profile.public_client_types : [],
    public_style_descriptors: Array.isArray(profile.public_style_descriptors) ? profile.public_style_descriptors : [],
    public_what_to_expect: profile.public_what_to_expect ?? null,
    public_good_fit_if: Array.isArray(profile.public_good_fit_if) ? profile.public_good_fit_if : [],
    public_qualifications: Array.isArray(profile.public_qualifications) ? profile.public_qualifications : [],
    public_years_experience: profile.public_years_experience ?? null,
    public_city: profile.public_city ?? null,
    public_country: profile.public_country ?? null,
  }, [
    profile.public_client_types, profile.public_style_descriptors, profile.public_what_to_expect,
    profile.public_good_fit_if, profile.public_qualifications, profile.public_years_experience,
    profile.public_city, profile.public_country,
  ]);

  const savePublic = async () => {
    if (!user) return;
    setSaving(true);
    // Non-marketing fields save live. Marketing fields shown on the public
    // therapist profile route through *_pending mirrors for admin review.
    const payload: any = {
      nickname: profile.nickname,
      pronouns: profile.pronouns,
      therapist_bio: profile.therapist_bio,
      welcome_message_pending: profile.welcome_message ?? null,
      profile_banner_url_pending: profile.banner_url ?? null,
      intro_video_url_pending: profile.intro_video_url ?? null,
    };
    const { error } = await supabase.from('profiles').update(payload).eq('id', user.id);
    setSaving(false);
    if (error) toast({ title: 'Save failed', description: error.message, variant: 'destructive' });
    else toast({
      title: 'Sent for review',
      description: 'Public profile changes go to Admin → Profile changes. Your visible profile stays the same until approved.',
    });
  };

  const toArr = (v: unknown): string[] => {
    if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
    if (typeof v === 'string') return v.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const saveClinical = async () => {
    if (!user) return;
    setSaving(true);
    const payload: any = {
      therapist_specialties: toArr(profile.therapist_specialties),
      therapy_types: toArr(profile.therapy_types),
      therapist_modalities: toArr(profile.therapist_modalities),
      therapist_languages: toArr(profile.therapist_languages),
      sliding_scale: !!profile.sliding_scale,
      accessibility_notes: profile.accessibility_notes ?? null,
      years_licensed: profile.years_licensed ?? null,
    };
    const { error } = await supabase.from('profiles').update(payload).eq('id', user.id);
    setSaving(false);
    if (error) toast({ title: 'Save failed', description: error.message, variant: 'destructive' });
    else toast({ title: 'Clinical details saved' });
  };

  const saveAvailability = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      therapist_hourly_rate: profile.therapist_hourly_rate,
      therapist_currency: profile.therapist_currency,
      therapist_available: profile.therapist_available,
    } as any).eq('id', user.id);
    setSaving(false);
    if (error) toast({ title: 'Save failed', description: error.message, variant: 'destructive' });
    else toast({ title: 'Availability saved' });
  };

  const submitVerification = async () => {
    if (!user) return;

    const licenseNumber = (profile._pending_license_number ?? profile.license_number ?? '').trim();
    const licenseType = (profile._pending_professional_title ?? profile.professional_title ?? '').trim();
    const licenseState = (profile._pending_license_state ?? '').trim();

    const updates: any = {};
    if (profile._pending_headshot_url) updates.therapist_avatar_url_pending = profile._pending_headshot_url;
    if (profile._pending_gov_id_url) updates.government_id_url_pending = profile._pending_gov_id_url;
    if (profile._pending_license_number) updates.license_number_pending = profile._pending_license_number;
    if (profile._pending_licensing_body) updates.licensing_body_pending = profile._pending_licensing_body;
    if (profile._pending_professional_title) updates.professional_title_pending = profile._pending_professional_title;

    if (Object.keys(updates).length === 0) {
      toast({ title: 'Nothing to submit', description: 'Change or upload a field first.' });
      return;
    }
    if (!licenseNumber) {
      toast({ title: 'License number required', description: 'Enter your license number before submitting.', variant: 'destructive' });
      return;
    }
    if (!licenseType) {
      toast({ title: 'Professional title required', description: 'Enter your professional title before submitting.', variant: 'destructive' });
      return;
    }
    if (!licenseState) {
      toast({ title: 'Licensing region required', description: 'Enter the state, region or country that issued your license.', variant: 'destructive' });
      return;
    }

    setSaving(true);
    const { error: pErr } = await supabase.from('profiles').update(updates).eq('id', user.id);
    if (pErr) { setSaving(false); toast({ title: 'Submit failed', description: pErr.message, variant: 'destructive' }); return; }

    const { error: cErr } = await supabase.from('therapist_credentials').insert({
      therapist_user_id: user.id,
      license_number: licenseNumber,
      license_type: licenseType,
      license_state: licenseState,
      status: 'pending',
      document_urls: profile._pending_gov_id_url ? [profile._pending_gov_id_url] : [],
    } as any);
    setSaving(false);
    if (cErr) { toast({ title: 'Review row failed', description: cErr.message, variant: 'destructive' }); return; }
    toast({ title: 'Sent to admin for review', description: 'Track it under Admin → Verification requests. Your live profile stays unchanged until it is approved.' });
    setProfile((p) => ({ ...p, _pending_headshot_url: '', _pending_gov_id_url: '', _pending_license_number: '', _pending_licensing_body: '', _pending_professional_title: '', _pending_license_state: '' }));
  };

  const handleUpload = async (bucket: string, field: string, file: File | null) => {
    if (!file || !user) return;
    try {
      const url = await uploadTo(bucket, user.id, file);
      set(field, url);
      toast({ title: 'Uploaded' });
    } catch (e: any) {
      toast({ title: 'Upload failed', description: e.message, variant: 'destructive' });
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;

  const anyPending = profile.therapist_avatar_url_pending || profile.government_id_url_pending || profile.license_number_pending || profile.licensing_body_pending || profile.professional_title_pending;
  const marketingPending = [
    ['Welcome message', profile.welcome_message_pending],
    ['Banner image', profile.profile_banner_url_pending],
    ['Intro video', profile.intro_video_url_pending],
    ['Public bio', profile.public_bio_pending],
    ['Public photo', profile.public_photo_url_pending],
    ['Focus areas', profile.public_focus_areas_pending],
    ['Fee', profile.public_fee_amount_pending],
    ['Treatment philosophy', profile.treatment_philosophy_pending],
    ['Cultural expertise', profile.cultural_expertise_pending],
    ['Availability', profile.public_availability_pending],
  ].filter(([, v]) => v !== null && v !== undefined && (Array.isArray(v) ? v.length > 0 : String(v).length > 0));

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-3xl">
      <header>
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <UserCircle className="h-5 w-5 text-primary" /> Professional profile
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Sensitive changes (license, professional title, headshot, government ID) go to <span className="font-medium text-foreground">Admin → Verification requests</span>. An admin reviews them before they appear on your public profile.
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          <Badge variant={profile.therapist_verified ? 'default' : 'outline'}>
            {profile.therapist_verified ? 'Verified' : 'Verification pending'}
          </Badge>
          {anyPending && <Badge variant="outline" className="border-amber-500/50 text-amber-700"><AlertCircle className="h-3 w-3 mr-1" /> Credential changes under review</Badge>}
          {marketingPending.length > 0 && (
            <Badge variant="outline" className="border-amber-500/50 text-amber-700">
              <AlertCircle className="h-3 w-3 mr-1" /> Profile changes under review: {marketingPending.map(([label]) => label).join(', ')}
            </Badge>
          )}
        </div>
      </header>

      <Accordion type="multiple" defaultValue={['identity']} className="space-y-3">
        <Section value="identity" icon={UserCircle} title="Public identity" subtitle="How clients see you in search and on your profile.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Display name</Label>
              <Input value={profile.nickname || ''} onChange={(e) => set('nickname', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Pronouns</Label>
              <Input value={profile.pronouns || ''} onChange={(e) => set('pronouns', e.target.value)} placeholder="she/her" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Welcome message</Label>
            <Textarea rows={2} value={profile.welcome_message || ''} onChange={(e) => set('welcome_message', e.target.value)} placeholder="A short message clients see when they open your profile." />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Bio</Label>
            <Textarea rows={4} value={profile.therapist_bio || ''} onChange={(e) => set('therapist_bio', e.target.value)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Banner image URL</Label>
              <Input value={profile.banner_url || ''} onChange={(e) => set('banner_url', e.target.value)} />
              <input type="file" accept="image/*" onChange={(e) => handleUpload('therapist-public-photos', 'banner_url', e.target.files?.[0] ?? null)} className="text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Intro video URL</Label>
              <Input value={profile.intro_video_url || ''} onChange={(e) => set('intro_video_url', e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <Button size="sm" onClick={savePublic} disabled={saving}>{saving ? 'Saving…' : 'Save public identity'}</Button>
        </Section>

        <Section value="verification" icon={ShieldCheck} title="Verification" subtitle="Headshot, government ID, license number and licensing body. Reviewed by an admin.">
          <SensitiveNote />

          <div className="space-y-1.5">
            <Label className="text-xs">Headshot (public)</Label>
            {profile.therapist_avatar_url && <img src={profile.therapist_avatar_url} alt="Current headshot" className="h-16 w-16 rounded-full object-cover border border-border" />}
            <input type="file" accept="image/*" className="text-xs"
              onChange={async (e) => {
                const file = e.target.files?.[0]; if (!file || !user) return;
                try { const url = await uploadTo('therapist-public-photos', user.id, file); set('_pending_headshot_url', url); toast({ title: 'Headshot uploaded — submit for review' }); }
                catch (err: any) { toast({ title: 'Upload failed', description: err.message, variant: 'destructive' }); }
              }} />
            {profile._pending_headshot_url && <p className="text-xs text-amber-700">Pending: new headshot ready to submit.</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Professional title</Label>
              <Input value={profile._pending_professional_title ?? profile.professional_title ?? ''} onChange={(e) => set('_pending_professional_title', e.target.value)} placeholder="e.g. Licensed Clinical Psychologist" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Licensing body</Label>
              <Input value={profile._pending_licensing_body ?? profile.licensing_body ?? ''} onChange={(e) => set('_pending_licensing_body', e.target.value)} placeholder="BACP, HCPC, APA…" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">License number</Label>
              <Input value={profile._pending_license_number ?? profile.license_number ?? ''} onChange={(e) => set('_pending_license_number', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Licensing state / region / country</Label>
              <Input value={profile._pending_license_state ?? ''} onChange={(e) => set('_pending_license_state', e.target.value)} placeholder="e.g. California, England, Romania" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Government ID (private, admin only)</Label>
            <input type="file" accept="image/*,application/pdf" className="text-xs"
              onChange={async (e) => {
                const file = e.target.files?.[0]; if (!file || !user) return;
                try { const path = await uploadTo('therapist-credentials', user.id, file); set('_pending_gov_id_url', path); toast({ title: 'Government ID uploaded' }); }
                catch (err: any) { toast({ title: 'Upload failed', description: err.message, variant: 'destructive' }); }
              }} />
            {profile._pending_gov_id_url && <p className="text-xs text-amber-700">Pending: government ID ready to submit.</p>}
          </div>

          <Button size="sm" onClick={submitVerification} disabled={saving}>
            <Upload className="h-3.5 w-3.5 mr-1.5" /> {saving ? 'Submitting…' : 'Submit changes for review'}
          </Button>
          {creds && (
            <p className="text-xs text-muted-foreground">Last submission: <span className="font-medium capitalize">{creds.status}</span>{creds.rejection_reason ? ` — ${creds.rejection_reason}` : ''}</p>
          )}
        </Section>

        <Section value="clinical" icon={Stethoscope} title="Clinical practice" subtitle="Specialties, modalities and how you work with clients. Put each entry on its own line if it contains a comma.">
          <div className="space-y-1.5">
            <Label className="text-xs">Specialties (one per line)</Label>
            <Textarea rows={3} value={(profile.therapist_specialties || []).join('\n')} onChange={(e) => set('therapist_specialties', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Therapy types (one per line)</Label>
            <Textarea rows={2} value={(profile.therapy_types || []).join('\n')} onChange={(e) => set('therapy_types', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} placeholder={'Individual\nCouples\nFamily'} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Modalities (one per line)</Label>
            <Textarea rows={2} value={(profile.therapist_modalities || []).join('\n')} onChange={(e) => set('therapist_modalities', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} placeholder={'CBT\nDBT\nEMDR'} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Languages (one per line)</Label>
            <Textarea rows={2} value={(profile.therapist_languages || []).join('\n')} onChange={(e) => set('therapist_languages', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Years licensed</Label>
              <Input type="number" value={profile.years_licensed || ''} onChange={(e) => set('years_licensed', parseInt(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5 flex flex-col justify-end">
              <Label className="text-xs">Sliding scale</Label>
              <Switch checked={!!profile.sliding_scale} onCheckedChange={(v) => set('sliding_scale', v)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Accessibility notes</Label>
            <Textarea rows={2} value={profile.accessibility_notes || ''} onChange={(e) => set('accessibility_notes', e.target.value)} placeholder="Wheelchair accessible, hearing-loop supported, etc." />
          </div>
          <Button size="sm" onClick={saveClinical} disabled={saving}>{saving ? 'Saving…' : 'Save clinical details'}</Button>
        </Section>

        <Section value="availability" icon={CalendarClock} title="Rates & availability" subtitle="Fees, formats, session length and when you're available. Changes save automatically.">
          <div className="flex justify-end -mt-2"><SavedChip status={availStatus} /></div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Hourly rate</Label>
              <Input type="number" value={profile.therapist_hourly_rate || ''} onChange={(e) => set('therapist_hourly_rate', parseInt(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Currency</Label>
              <Input value={profile.therapist_currency || ''} onChange={(e) => set('therapist_currency', e.target.value.toUpperCase())} placeholder="USD" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Session length (min)</Label>
              <Input type="number" value={profile.session_length_minutes || ''} onChange={(e) => set('session_length_minutes', parseInt(e.target.value) || null)} placeholder="50" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Session formats</Label>
            <div className="flex flex-wrap gap-2">
              {['Online', 'In person', 'Hybrid'].map((fmt) => {
                const active = Array.isArray(profile.session_formats) && profile.session_formats.includes(fmt);
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => toggleInArr('session_formats', fmt)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-foreground border-border hover:bg-muted'}`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Time zone</Label>
              <Input value={profile.timezone || ''} onChange={(e) => set('timezone', e.target.value)} placeholder="Europe/London" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Typical response time</Label>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={profile.response_time_hours ?? ''}
                onChange={(e) => set('response_time_hours', e.target.value === '' ? null : parseInt(e.target.value))}
              >
                <option value="">Select…</option>
                <option value="2">Within a few hours</option>
                <option value="12">Same day</option>
                <option value="24">Within 24 hours</option>
                <option value="48">Within 48 hours</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Accepting new clients</Label>
            <div className="flex items-center gap-3">
              <Switch checked={!!profile.therapist_available} onCheckedChange={(v) => set('therapist_available', v)} />
              <span className="text-xs text-muted-foreground">{profile.therapist_available ? 'Visible in search as accepting.' : 'Hidden as accepting in search.'}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Weekly availability</Label>
            <div className="overflow-x-auto">
              <table className="text-xs w-full">
                <thead>
                  <tr className="text-muted-foreground">
                    <th className="text-left font-normal py-1">Day</th>
                    {WINDOWS.map(([k, l]) => <th key={k} className="font-normal py-1 px-2">{l}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map(([d, lbl]) => (
                    <tr key={d} className="border-t border-border">
                      <td className="py-2 font-medium">{lbl}</td>
                      {WINDOWS.map(([w]) => {
                        const on = (profile.availability_windows?.[d] || []).includes(w);
                        return (
                          <td key={w} className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => toggleWindow(d, w)}
                              className={`h-6 w-6 rounded-md border transition-colors ${on ? 'bg-primary border-primary' : 'bg-background border-border hover:bg-muted'}`}
                              aria-label={`Toggle ${lbl} ${w}`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Section>

        <Section value="fit" icon={Sparkles} title="Fit & style" subtitle="Help clients decide if you're the right therapist for them. Changes save automatically.">
          <div className="flex justify-end -mt-2"><SavedChip status={fitStatus} /></div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Years of experience</Label>
              <Input type="number" value={profile.public_years_experience || ''} onChange={(e) => set('public_years_experience', parseInt(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">City</Label>
              <Input value={profile.public_city || ''} onChange={(e) => set('public_city', e.target.value)} placeholder="London" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Country</Label>
              <Input value={profile.public_country || ''} onChange={(e) => set('public_country', e.target.value)} placeholder="United Kingdom" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Who you work with</Label>
            <div className="flex flex-wrap gap-2">
              {CLIENT_TYPES.map((ct) => {
                const active = Array.isArray(profile.public_client_types) && profile.public_client_types.includes(ct);
                return (
                  <button key={ct} type="button" onClick={() => toggleInArr('public_client_types', ct)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-foreground border-border hover:bg-muted'}`}>
                    {ct}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Therapeutic style</Label>
            <div className="flex flex-wrap gap-2">
              {STYLE_DESCRIPTORS.map((s) => {
                const active = Array.isArray(profile.public_style_descriptors) && profile.public_style_descriptors.includes(s);
                return (
                  <button key={s} type="button" onClick={() => toggleInArr('public_style_descriptors', s)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-foreground border-border hover:bg-muted'}`}>
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">What to expect from the first session</Label>
            <Textarea rows={3} value={profile.public_what_to_expect || ''} onChange={(e) => set('public_what_to_expect', e.target.value)} placeholder="Describe what a first session with you looks like." />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Good fit if… (one per line)</Label>
            <Textarea
              rows={3}
              value={(profile.public_good_fit_if || []).join('\n')}
              onChange={(e) => set('public_good_fit_if', e.target.value.split(/\n+/).map((s: string) => s.trim()).filter(Boolean))}
              placeholder={'You experience anxiety or burnout\nYou prefer structured CBT techniques\nYou want practical tools between sessions'}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Qualifications (one per line)</Label>
            <Textarea
              rows={3}
              value={(profile.public_qualifications || []).join('\n')}
              onChange={(e) => set('public_qualifications', e.target.value.split(/\n+/).map((s: string) => s.trim()).filter(Boolean))}
              placeholder={'MSc Clinical Psychology, University of X\nBACP Registered\nEMDR Level 2 Certified'}
            />
          </div>
        </Section>

        <Section value="documents" icon={FileCheck2} title="Supporting documents" subtitle="Additional certificates and diplomas visible to admins.">
          <div className="space-y-1.5">
            <Label className="text-xs">Upload a document</Label>
            <input type="file" accept="image/*,application/pdf" className="text-xs"
              onChange={async (e) => {
                const file = e.target.files?.[0]; if (!file || !user) return;
                try {
                  const path = await uploadTo('therapist-credentials', user.id, file);
                  await supabase.from('therapist_credentials').insert({
                    therapist_user_id: user.id, license_type: 'Supporting document', status: 'pending', document_urls: [path],
                  } as any);
                  toast({ title: 'Document submitted for review' });
                } catch (err: any) { toast({ title: 'Upload failed', description: err.message, variant: 'destructive' }); }
              }} />
          </div>
        </Section>
      </Accordion>
    </div>
  );
}

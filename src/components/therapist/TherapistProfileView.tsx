import { useEffect, useState } from 'react';
import { UserCircle, Stethoscope, CalendarClock, Sparkles, Loader2, Trash2, Globe } from 'lucide-react';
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
import { TherapistAvailabilityManager } from './TherapistAvailabilityManager';
import { TherapistDeleteAccountCard } from './settings/TherapistDeleteAccountCard';
import { LgbtqAffirmingBadge } from './LgbtqAffirmingBadge';
import type { Client } from './types';

const CLIENT_TYPES = ['Adults', 'Teenagers', 'Children', 'Couples', 'Families', 'Students', 'Professionals', 'Older adults'];
const STYLE_DESCRIPTORS = ['Collaborative', 'Compassionate', 'Practical', 'Reflective', 'Structured', 'Warm', 'Direct', 'Playful'];

type ProfileRow = Record<string, any>;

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

/**
 * TherapistProfileView — edit-and-save surface for the therapist's own
 * marketing profile. Credential verification lives in the Admin console;
 * this page is for editing what the therapist entered during signup and
 * onboarding, plus a delete-account section at the bottom.
 */
export function TherapistProfileView({ activeClients = [] }: { activeClients?: Client[] } = {}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileRow>({});

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      // Default accepting-new-clients ON if it was never set (matches new DB default).
      const p: ProfileRow = (data as any) || {};
      if (p.therapist_available === null || p.therapist_available === undefined) {
        p.therapist_available = true;
      }
      setProfile(p);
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

  const toArr = (v: unknown): string[] => {
    if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
    if (typeof v === 'string') return v.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const saveSection = async (label: string, payload: Record<string, any>) => {
    if (!user) return;
    setSaving(label);
    const { error } = await supabase.from('profiles').update(payload as any).eq('id', user.id);
    setSaving(null);
    if (error) toast({ title: 'Save failed', description: error.message, variant: 'destructive' });
    else toast({ title: 'Saved', description: `${label} updated.` });
  };

  const saveIdentity = () =>
    saveSection('Public identity', {
      nickname: profile.nickname ?? null,
      pronouns: profile.pronouns ?? null,
      therapist_bio: profile.therapist_bio ?? null,
      welcome_message: profile.welcome_message ?? null,
      banner_url: profile.banner_url ?? null,
      intro_video_url: profile.intro_video_url ?? null,
    });

  const saveClinical = () =>
    saveSection('Clinical practice', {
      therapist_specialties: toArr(profile.therapist_specialties),
      therapy_types: toArr(profile.therapy_types),
      therapist_modalities: toArr(profile.therapist_modalities),
      therapist_languages: toArr(profile.therapist_languages),
      therapist_how_i_work: profile.therapist_how_i_work?.trim() || null,
      sliding_scale: !!profile.sliding_scale,
      lgbtq_affirming: !!profile.lgbtq_affirming,
      accessibility_notes: profile.accessibility_notes ?? null,
      years_licensed: profile.years_licensed ?? null,
    });

  const saveFees = () =>
    saveSection('Rates & availability', {
      therapist_hourly_rate: profile.therapist_hourly_rate ?? null,
      therapist_currency: profile.therapist_currency ?? null,
      therapist_fees_note: profile.therapist_fees_note?.trim() || null,
      therapist_available: !!profile.therapist_available,
      session_length_minutes: profile.session_length_minutes ?? null,
      timezone: profile.timezone ?? null,
      response_time_hours: profile.response_time_hours ?? null,
      session_formats: Array.isArray(profile.session_formats) ? profile.session_formats : [],
    });

  const saveFit = () =>
    saveSection('Fit & style', {
      public_client_types: Array.isArray(profile.public_client_types) ? profile.public_client_types : [],
      public_style_descriptors: Array.isArray(profile.public_style_descriptors) ? profile.public_style_descriptors : [],
      public_what_to_expect: profile.public_what_to_expect ?? null,
      public_good_fit_if: toArr(profile.public_good_fit_if),
      public_qualifications: toArr(profile.public_qualifications),
      public_years_experience: profile.public_years_experience ?? null,
      public_city: profile.public_city ?? null,
      public_country: profile.public_country ?? null,
      accepted_client_countries: toArr(profile.accepted_client_countries),
      client_location_note: profile.client_location_note?.trim() || null,
    });

  const toggleAvailable = async (v: boolean) => {
    set('therapist_available', v);
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ therapist_available: v } as any).eq('id', user.id);
    if (error) {
      set('therapist_available', !v);
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
      return;
    }
    toast({
      title: v ? 'Accepting new clients' : 'Not accepting new clients',
      description: v
        ? 'Your profile is visible in the Find a Therapist directory.'
        : 'Your profile is now hidden from the Find a Therapist directory.',
    });
  };

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-3xl">
      <header>
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <UserCircle className="h-5 w-5 text-primary" /> Professional profile
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Edit what clients see. Credential and licence changes are handled by admins under <span className="font-medium text-foreground">Verification</span>.
        </p>
        <div className="mt-3">
          <Badge variant={profile.therapist_verified ? 'default' : 'outline'}>
            {profile.therapist_verified ? 'Verified' : 'Verification pending'}
          </Badge>
        </div>
      </header>

      {/* Accepting new clients — top-level toggle, immediate save. */}
      <div className="rounded-2xl border border-border bg-card p-4 flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-foreground">Accepting new clients</div>
          <p className="text-xs text-muted-foreground mt-1">
            {profile.therapist_available
              ? 'Your profile shows in the Find a Therapist directory.'
              : 'Your profile is hidden from the directory. Existing clients are unaffected.'}
          </p>
        </div>
        <Switch checked={!!profile.therapist_available} onCheckedChange={toggleAvailable} />
      </div>

      <Accordion type="single" collapsible defaultValue="identity" className="space-y-3">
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
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Intro video URL</Label>
              <Input value={profile.intro_video_url || ''} onChange={(e) => set('intro_video_url', e.target.value)} placeholder="https://..." />
            </div>
          </div>
          <Button size="sm" onClick={saveIdentity} disabled={saving === 'Public identity'}>
            {saving === 'Public identity' ? 'Saving…' : 'Save'}
          </Button>
        </Section>

        <Section value="clinical" icon={Stethoscope} title="How I work" subtitle="Approach, modalities, specialities and languages. One entry per line if it contains a comma.">
          <div className="space-y-1.5">
            <Label className="text-xs">How I work</Label>
            <Textarea
              rows={4}
              value={profile.therapist_how_i_work || ''}
              onChange={(e) => set('therapist_how_i_work', e.target.value)}
              placeholder="Describe your therapeutic approach and what a typical session looks like."
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Modalities (one per line)</Label>
            <Textarea rows={2} value={(profile.therapist_modalities || []).join('\n')} onChange={(e) => set('therapist_modalities', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} placeholder={'CBT\nDBT\nEMDR'} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Specialties (one per line)</Label>
            <Textarea rows={3} value={(profile.therapist_specialties || []).join('\n')} onChange={(e) => set('therapist_specialties', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Therapy types (one per line)</Label>
            <Textarea rows={2} value={(profile.therapy_types || []).join('\n')} onChange={(e) => set('therapy_types', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} placeholder={'Individual\nCouples\nFamily'} />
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
          <div className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
            <div className="space-y-1">
              <Label className="text-xs">LGBTQ+ affirming practice</Label>
              <p className="text-xs text-muted-foreground">Displayed as a badge on your public profile.</p>
              {profile.lgbtq_affirming && <LgbtqAffirmingBadge className="mt-1" />}
            </div>
            <Switch checked={!!profile.lgbtq_affirming} onCheckedChange={(v) => set('lgbtq_affirming', v)} />
          </div>
          <Button size="sm" onClick={saveClinical} disabled={saving === 'Clinical practice'}>
            {saving === 'Clinical practice' ? 'Saving…' : 'Save'}
          </Button>
        </Section>

        <Section value="fees" icon={CalendarClock} title="Fees & session details" subtitle="Rate, sliding-scale note, formats, and typical response time.">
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
            <Label className="text-xs">Fees note</Label>
            <Textarea
              rows={3}
              value={profile.therapist_fees_note || ''}
              onChange={(e) => set('therapist_fees_note', e.target.value)}
              placeholder="Explain sliding-scale availability, insurance accepted, first-session pricing, cancellation policy, etc."
            />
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

          <Button size="sm" onClick={saveFees} disabled={saving === 'Rates & availability'}>
            {saving === 'Rates & availability' ? 'Saving…' : 'Save'}
          </Button>
        </Section>

        <Section value="availability" icon={CalendarClock} title="Weekly availability" subtitle="Set the times you're available for new sessions.">
          <TherapistAvailabilityManager activeClients={activeClients} />
        </Section>

        <Section value="fit" icon={Sparkles} title="Fit & style" subtitle="Help clients decide if you're the right therapist for them.">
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
            <Label className="text-xs flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> Countries / regions where you accept clients</Label>
            <Textarea
              rows={3}
              value={(profile.accepted_client_countries || []).join('\n')}
              onChange={(e) => set('accepted_client_countries', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))}
              placeholder={'United Kingdom\nIreland\nUnited States\nWorldwide online'}
            />
            <p className="text-xs text-muted-foreground">Clients will see this on your public profile and can filter by country.</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Client location note</Label>
            <Textarea
              rows={2}
              value={profile.client_location_note || ''}
              onChange={(e) => set('client_location_note', e.target.value)}
              placeholder="e.g. I work online with adults in the UK and Ireland, and internationally where local rules allow."
            />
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

          <Button size="sm" onClick={saveFit} disabled={saving === 'Fit & style'}>
            {saving === 'Fit & style' ? 'Saving…' : 'Save'}
          </Button>
        </Section>

        <Section value="delete" icon={Trash2} title="Delete profile" subtitle="Permanently remove your therapist account and all associated data.">
          <TherapistDeleteAccountCard />
        </Section>
      </Accordion>
    </div>
  );
}

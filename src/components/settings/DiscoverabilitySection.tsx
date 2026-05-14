import { useEffect, useState } from 'react';
import { Globe, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';

const MODALITY_SUGGESTIONS = ['Integrative', 'CBT', 'Psychodynamic', 'Person-centred', 'Humanistic', 'EMDR', 'Schema'];
const LANGUAGE_OPTIONS = ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Polish', 'Arabic', 'Urdu', 'Hindi', 'Mandarin', 'Cantonese'];

export function DiscoverabilitySection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [discoverable, setDiscoverable] = useState(false);
  const [status, setStatus] = useState<string>('none');
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [form, setForm] = useState({
    public_display_name: '',
    public_modality: '',
    public_region: '',
    public_bio: '',
    public_photo_url: '',
    public_languages: ['English'] as string[],
    accreditation_body: '',
    accreditation_number: '',
    discoverable_show_accreditation: false,
  });

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from('profiles')
        .select('discoverable, discoverable_status, discoverable_rejection_reason, public_display_name, public_modality, public_region, public_bio, public_photo_url, public_languages, accreditation_body, accreditation_number, discoverable_show_accreditation, nickname')
        .eq('id', user.id).single();
      if (data) {
        setDiscoverable(!!(data as any).discoverable);
        setStatus((data as any).discoverable_status || 'none');
        setRejectionReason((data as any).discoverable_rejection_reason || null);
        setForm({
          public_display_name: (data as any).public_display_name || (data as any).nickname || '',
          public_modality: (data as any).public_modality || '',
          public_region: (data as any).public_region || '',
          public_bio: (data as any).public_bio || '',
          public_photo_url: (data as any).public_photo_url || '',
          public_languages: ((data as any).public_languages?.length ? (data as any).public_languages : ['English']),
          accreditation_body: (data as any).accreditation_body || '',
          accreditation_number: (data as any).accreditation_number || '',
          discoverable_show_accreditation: !!(data as any).discoverable_show_accreditation,
        });
      }
      setLoaded(true);
    })();
  }, [user]);

  const toggleDiscoverable = async (next: boolean) => {
    if (!user) return;
    if (!next) {
      // Turn OFF immediately removes from public
      const { error } = await supabase.from('profiles').update({ discoverable: false } as any).eq('id', user.id);
      if (error) { toast({ title: 'Error', variant: 'destructive' }); return; }
      setDiscoverable(false);
      toast({ title: 'Removed from public page', description: 'You will not appear on Find a therapist.' });
      return;
    }
    setDiscoverable(true);
    toast({ title: 'Fill in your listing below', description: 'Submit when you\'re ready — Sam will review it.' });
  };

  const handlePhoto = async (file: File) => {
    if (!user) return;
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${user.id}/photo-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('therapist-public-photos').upload(path, file, { upsert: true });
    if (error) { toast({ title: 'Upload failed', description: error.message, variant: 'destructive' }); return; }
    const { data } = supabase.storage.from('therapist-public-photos').getPublicUrl(path);
    setForm(f => ({ ...f, public_photo_url: data.publicUrl }));
  };

  const toggleLang = (lang: string) => {
    setForm(f => ({ ...f, public_languages: f.public_languages.includes(lang) ? f.public_languages.filter(l => l !== lang) : [...f.public_languages, lang] }));
  };

  const submitListing = async () => {
    if (!user) return;
    if (!form.public_display_name.trim() || !form.public_modality.trim() || !form.public_region.trim() || !form.public_bio.trim() || !form.public_photo_url || !form.accreditation_body.trim() || !form.accreditation_number.trim()) {
      toast({ title: 'All fields required', description: 'Please complete every field before submitting.', variant: 'destructive' });
      return;
    }
    if (form.public_bio.length > 280) { toast({ title: 'Bio too long', description: 'Please keep your bio under 280 characters.', variant: 'destructive' }); return; }
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      discoverable: true,
      discoverable_status: 'pending',
      discoverable_submitted_at: new Date().toISOString(),
      discoverable_rejection_reason: null,
      public_display_name: form.public_display_name.trim(),
      public_modality: form.public_modality.trim(),
      public_region: form.public_region.trim(),
      public_bio: form.public_bio.trim(),
      public_photo_url: form.public_photo_url,
      public_languages: form.public_languages,
      accreditation_body: form.accreditation_body.trim(),
      accreditation_number: form.accreditation_number.trim(),
      discoverable_show_accreditation: form.discoverable_show_accreditation,
    } as any).eq('id', user.id);
    setSaving(false);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    setStatus('pending');
    setRejectionReason(null);
    await supabase.functions.invoke('notify-admin-new-listing');
    toast({ title: 'Submitted for review', description: 'Sam will review your listing shortly. You\'ll get an email once it\'s approved.' });
  };

  if (!loaded) return null;

  const StatusBadge = () => {
    if (!discoverable) return null;
    if (status === 'approved') return <Badge className="bg-emerald-600 text-white"><CheckCircle2 className="h-3 w-3 mr-1" /> Approved & live</Badge>;
    if (status === 'pending') return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" /> Pending review</Badge>;
    if (status === 'rejected') return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" /> Changes requested</Badge>;
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5 text-primary" /> Discoverability</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <h3 className="text-sm font-medium">Be findable by new clients</h3>
          <p className="text-xs text-muted-foreground mt-1">
            Theralink can list you on our public 'Find a therapist' page, where new clients can discover you and request sessions. You control whether to be listed.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 p-3 rounded-lg border">
          <div className="flex-1">
            <Label className="text-sm font-medium">List me on Theralink's Find a therapist page</Label>
            <div className="mt-1"><StatusBadge /></div>
          </div>
          <Switch checked={discoverable} onCheckedChange={toggleDiscoverable} />
        </div>

        {status === 'rejected' && rejectionReason && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm">
            <strong>Sam asked for an update:</strong> {rejectionReason}
          </div>
        )}

        {discoverable && (
          <div className="space-y-4 pt-2 border-t">
            <p className="text-xs text-muted-foreground">All fields are required. Any edit re-submits for review.</p>

            <div className="space-y-1.5">
              <Label htmlFor="d-name">Public display name</Label>
              <Input id="d-name" value={form.public_display_name} onChange={e => setForm(f => ({ ...f, public_display_name: e.target.value }))} maxLength={120} />
            </div>

            <div className="space-y-1.5">
              <Label>Photo</Label>
              {form.public_photo_url && <img src={form.public_photo_url} alt="" className="w-20 h-20 rounded-full object-cover" />}
              <Input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) handlePhoto(f); }} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="d-mod">Modality</Label>
              <Input id="d-mod" value={form.public_modality} onChange={e => setForm(f => ({ ...f, public_modality: e.target.value }))} placeholder="e.g. Integrative" />
              <div className="flex flex-wrap gap-1.5">
                {MODALITY_SUGGESTIONS.map(m => (
                  <button key={m} type="button" onClick={() => setForm(f => ({ ...f, public_modality: m }))} className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-accent">{m}</button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="d-region">Region or city (UK)</Label>
              <Input id="d-region" value={form.public_region} onChange={e => setForm(f => ({ ...f, public_region: e.target.value }))} placeholder="e.g. London, Manchester" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="d-bio">Public bio (2 sentences, 280 char max)</Label>
              <Textarea id="d-bio" value={form.public_bio} onChange={e => setForm(f => ({ ...f, public_bio: e.target.value.slice(0, 280) }))} maxLength={280} rows={3} />
              <p className="text-[11px] text-muted-foreground text-right">{form.public_bio.length}/280</p>
            </div>

            <div className="space-y-1.5">
              <Label>Languages spoken</Label>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGE_OPTIONS.map(l => (
                  <button key={l} type="button" onClick={() => toggleLang(l)} className={`text-xs px-2.5 py-1 rounded-full border ${form.public_languages.includes(l) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{l}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="d-acc-body">Accreditation body</Label>
                <Input id="d-acc-body" value={form.accreditation_body} onChange={e => setForm(f => ({ ...f, accreditation_body: e.target.value }))} placeholder="e.g. BACP" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="d-acc-num">Registration number</Label>
                <Input id="d-acc-num" value={form.accreditation_number} onChange={e => setForm(f => ({ ...f, accreditation_number: e.target.value }))} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border">
              <Label className="text-sm">Show my accreditation publicly</Label>
              <Switch checked={form.discoverable_show_accreditation} onCheckedChange={v => setForm(f => ({ ...f, discoverable_show_accreditation: v }))} />
            </div>

            <Button onClick={submitListing} disabled={saving} className="w-full">
              {saving ? 'Submitting…' : status === 'approved' ? 'Save changes (re-submit for review)' : 'Submit for review'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

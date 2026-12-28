import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { useEffect, useState } from 'react';
import { Globe, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
import { FOCUS_AREAS as FOCUS_AREA_OPTIONS } from '@/lib/therapistFocusAreas';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

const SESSION_FORMAT_VALUES: Array<'in_person' | 'online' | 'both'> = ['in_person', 'online', 'both'];

const DISCOVERABILITY_COLUMNS = 'discoverable, discoverable_status, public_display_name, public_modality, public_region, public_bio, public_photo_url, public_languages, accreditation_body, accreditation_number, discoverable_show_accreditation, public_focus_areas, public_session_format, public_accepting_clients, nickname';
const prefetchCache = new Map<string, Promise<any>>();

/** Start loading the public-profile settings early (e.g. when Settings opens) so the section shows instantly. */
export function prefetchDiscoverability(userId: string) {
  if (!prefetchCache.has(userId)) {
    const p = Promise.resolve(
      supabase.from('profiles').select(DISCOVERABILITY_COLUMNS).eq('id', userId).single(),
    ).then((r) => r.data, () => null);
    prefetchCache.set(userId, p);
  }
  return prefetchCache.get(userId)!;
}

export function DiscoverabilitySection() {
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const { toast } = useToast();
  const MODALITY_SUGGESTIONS = t('discoverabilitySection.modalitySuggestions', { returnObjects: true }) as unknown as string[];
  const LANGUAGE_OPTIONS = t('discoverabilitySection.languageOptions', { returnObjects: true }) as unknown as string[];
  const [loaded, setLoaded] = useState(false);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [discoverable, setDiscoverable] = useState(false);
  const [live, setLive] = useState(false);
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
    public_focus_areas: [] as string[],
    public_session_format: 'both' as 'in_person' | 'online' | 'both',
    public_accepting_clients: true,
  });

  useEffect(() => {
    if (!user) return;
    (async () => {
      const data = await prefetchDiscoverability(user.id);
      // Later visits re-read fresh values instead of a stale cached copy.
      prefetchCache.delete(user.id);
      // An empty form here could be published over the real profile.
      if (!data) { setLoadFailed(true); return; }
      if (data) {
        const d = data as any;
        setDiscoverable(!!d.discoverable);
        setLive(!!d.discoverable && d.discoverable_status === 'approved');
        setForm({
          public_display_name: d.public_display_name || d.nickname || '',
          public_modality: d.public_modality || '',
          public_region: d.public_region || '',
          public_bio: d.public_bio || '',
          public_photo_url: d.public_photo_url || '',
          public_languages: (d.public_languages?.length ? d.public_languages : ['English']),
          accreditation_body: d.accreditation_body || '',
          accreditation_number: d.accreditation_number || '',
          discoverable_show_accreditation: !!d.discoverable_show_accreditation,
          public_focus_areas: d.public_focus_areas || [],
          public_session_format: (d.public_session_format as any) || 'both',
          public_accepting_clients: d.public_accepting_clients ?? true,
        });
      }
      setLoaded(true);
    })();
  }, [user, attempt, setLoadFailed]);

  const toggleDiscoverable = async (next: boolean) => {
    if (!user || saving) return;
    setSaving(true);
    // Written through a security-definer RPC: a profile trigger blocks direct
    // writes to the discoverable columns, which used to make the switch snap back.
    const { error } = await supabase.rpc('set_own_discoverability' as any, { _discoverable: next });
    if (error) {
      setSaving(false);
      toast({ title: t('discoverabilitySection.toasts.updateFailedTitle'), description: error.message, variant: 'destructive' });
      return;
    }
    // Read the stored value back so the switch can never show a state the
    // database did not accept.
    const { data: saved } = await supabase
      .from('profiles')
      .select('discoverable, discoverable_status')
      .eq('id', user.id)
      .single();
    const isOn = !!(saved as any)?.discoverable;
    setSaving(false);
    setDiscoverable(isOn);
    setLive(isOn && (saved as any)?.discoverable_status === 'approved');
    if (isOn !== next) {
      toast({
        title: t('discoverabilitySection.toasts.notChangedTitle'),
        description: t('discoverabilitySection.toasts.notChangedDescription'),
        variant: 'destructive',
      });
      return;
    }
    const approved = (saved as any)?.discoverable_status === 'approved';
    toast(
      next && !approved
        ? {
            title: t('discoverabilitySection.toasts.pendingTitle', { defaultValue: 'Sent for review' }),
            description: t('discoverabilitySection.toasts.pendingDescription', { defaultValue: 'Our team reviews new listings before they appear in the directory.' }),
          }
        : next
        ? { title: t('discoverabilitySection.toasts.liveTitle'), description: t('discoverabilitySection.toasts.liveAddDetails') }
        : { title: t('discoverabilitySection.toasts.removedTitle'), description: t('discoverabilitySection.toasts.removedDescription') },
    );
  };



  const deletePublicProfile = async () => {
    if (!user) return;
    const ok = window.confirm(t('discoverabilitySection.confirmDeleteProfile'));
    if (!ok) return;
    setSaving(true);
    const { error: unlistErr } = await supabase.rpc('set_own_discoverability' as any, { _discoverable: false });
    const { error } = await supabase.from('profiles').update({
      public_display_name: null,
      public_modality: null,
      public_region: null,
      public_bio: null,
      public_photo_url: null,
      public_languages: [],
      public_focus_areas: [],
      public_session_format: 'both',
      public_accepting_clients: false,
      discoverable_show_accreditation: false,
    } as any).eq('id', user.id);
    // Take the stored photos down too, so an old link stops showing them.
    let photoErr: { message: string } | null = null;
    if (!unlistErr && !error) {
      const bucket = supabase.storage.from('therapist-public-photos');
      const { data: files, error: listErr } = await bucket.list(user.id, { limit: 1000 });
      photoErr = listErr;
      if (!listErr && files && files.length > 0) {
        const { error: removeErr } = await bucket.remove(files.map((f) => `${user.id}/${f.name}`));
        photoErr = removeErr;
      }
    }
    setSaving(false);
    const failure = unlistErr || error || photoErr;
    if (failure) { toast({ title: t('discoverabilitySection.toasts.errorTitle'), description: failure.message, variant: 'destructive' }); return; }
    setDiscoverable(false);
    setLive(false);
    setForm({
      public_display_name: '', public_modality: '', public_region: '', public_bio: '',
      public_photo_url: '', public_languages: ['English'],
      accreditation_body: form.accreditation_body, accreditation_number: form.accreditation_number,
      discoverable_show_accreditation: false,
      public_focus_areas: [], public_session_format: 'both', public_accepting_clients: true,
    });
    toast({ title: t('discoverabilitySection.toasts.profileDeletedTitle'), description: t('discoverabilitySection.toasts.profileDeletedDescription') });
  };


  const handlePhoto = async (file: File) => {
    if (!user) return;
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${user.id}/photo-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('therapist-public-photos').upload(path, file, { upsert: true });
    if (error) { toast({ title: t('discoverabilitySection.toasts.uploadFailedTitle'), description: error.message, variant: 'destructive' }); return; }
    const { data } = supabase.storage.from('therapist-public-photos').getPublicUrl(path);
    setForm(f => ({ ...f, public_photo_url: data.publicUrl }));
  };

  const toggleLang = (lang: string) => {
    setForm(f => ({ ...f, public_languages: f.public_languages.includes(lang) ? f.public_languages.filter(l => l !== lang) : [...f.public_languages, lang] }));
  };

  const saveAndGoLive = async () => {
    if (!user) return;
    if (!form.public_display_name.trim() || !form.public_modality.trim() || !form.public_region.trim() || !form.public_bio.trim() || !form.public_photo_url || !form.accreditation_body.trim() || !form.accreditation_number.trim()) {
      toast({ title: t('discoverabilitySection.toasts.allFieldsRequiredTitle'), description: t('discoverabilitySection.toasts.allFieldsRequiredDescription'), variant: 'destructive' });
      return;
    }
    if (form.public_bio.length > 280) { toast({ title: t('discoverabilitySection.toasts.bioTooLongTitle'), description: t('discoverabilitySection.toasts.bioTooLongDescription'), variant: 'destructive' }); return; }
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      public_display_name: form.public_display_name.trim(),
      public_modality: form.public_modality.trim(),
      public_region: form.public_region.trim(),
      public_bio: form.public_bio.trim(),
      public_photo_url: form.public_photo_url,
      public_languages: form.public_languages,
      accreditation_body: form.accreditation_body.trim(),
      accreditation_number: form.accreditation_number.trim(),
      discoverable_show_accreditation: form.discoverable_show_accreditation,
      public_focus_areas: form.public_focus_areas,
      public_session_format: form.public_session_format,
      public_accepting_clients: form.public_accepting_clients,
    } as any).eq('id', user.id);
    if (error) { setSaving(false); toast({ title: t('discoverabilitySection.toasts.errorTitle'), description: error.message, variant: 'destructive' }); return; }
    const { error: listErr } = await supabase.rpc('set_own_discoverability' as any, { _discoverable: true });
    setSaving(false);
    if (listErr) { toast({ title: t('discoverabilitySection.toasts.savedNotListedTitle'), description: listErr.message, variant: 'destructive' }); return; }
    const wasAlreadyLive = live;
    setDiscoverable(true);
    setLive(true);
    // The toast alone was easy to miss while scrolled into a long form, and
    // the button's own label never changed on success - a therapist editing
    // an already-live profile had nothing on screen telling them the save
    // actually went through. Mirrors the transient "Saved" state other save
    // buttons in the app already use.
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
    toast(
      wasAlreadyLive
        ? { title: t('discoverabilitySection.toasts.savedTitle'), description: t('discoverabilitySection.toasts.savedDescription') }
        : { title: t('discoverabilitySection.toasts.liveTitle'), description: t('discoverabilitySection.toasts.liveClientsDescription') }
    );
  };

  if (loadFailed) return <LoadFailed onRetry={retry} />;
  if (!loaded) return <div className="flex justify-center py-6"><BrandLoader /></div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5 text-primary" /> {t('discoverabilitySection.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <h3 className="text-sm font-medium">{t('discoverabilitySection.sectionHeading')}</h3>
          <p className="text-xs text-muted-foreground mt-1">
            {t('discoverabilitySection.sectionDescription')}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 p-3 rounded-lg border">
          <div className="flex-1">
            <Label className="text-sm font-medium">{t('discoverabilitySection.listMeLabel')}</Label>
            {live && (
              <div className="mt-1">
                <Badge className="bg-emerald-600 text-cream"><CheckCircle2 className="h-3 w-3 mr-1" /> {t('discoverabilitySection.liveBadge')}</Badge>
              </div>
            )}
          </div>
          <Switch
            checked={discoverable}
            disabled={saving}
            onCheckedChange={toggleDiscoverable}
            aria-label={t('discoverabilitySection.listMeLabel')}
          />
        </div>

        {discoverable && (
          <div className="space-y-4 pt-2 border-t">
            <p className="text-xs text-muted-foreground">{t('discoverabilitySection.allFieldsRequired')}</p>

            <div className="space-y-1.5">
              <Label htmlFor="d-name">{t('discoverabilitySection.displayNameLabel')}</Label>
              <Input id="d-name" value={form.public_display_name} onChange={e => setForm(f => ({ ...f, public_display_name: e.target.value }))} maxLength={120} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="d-photo">{t('discoverabilitySection.photoLabel')}</Label>
              <TherapistPhotoImg src={form.public_photo_url} alt="" className="w-20 h-20 rounded-full object-cover" />
              <Input id="d-photo" type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) handlePhoto(f); }} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="d-mod">{t('discoverabilitySection.modalityLabel')}</Label>
              <Input id="d-mod" value={form.public_modality} onChange={e => setForm(f => ({ ...f, public_modality: e.target.value }))} placeholder={t('discoverabilitySection.modalityPlaceholder')} />
              <div className="flex flex-wrap gap-1.5">
                {MODALITY_SUGGESTIONS.map(m => (
                  <button key={m} type="button" onClick={() => setForm(f => ({ ...f, public_modality: m }))} className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-accent">{m}</button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="d-region">{t('discoverabilitySection.regionLabel')}</Label>
              <Input id="d-region" value={form.public_region} onChange={e => setForm(f => ({ ...f, public_region: e.target.value }))} placeholder={t('discoverabilitySection.regionPlaceholder')} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="d-bio">{t('discoverabilitySection.bioLabel')}</Label>
              <Textarea id="d-bio" value={form.public_bio} onChange={e => setForm(f => ({ ...f, public_bio: e.target.value.slice(0, 280) }))} maxLength={280} rows={3} />
              <p className="text-[11px] text-muted-foreground text-right">{t('discoverabilitySection.bioCounter', { count: form.public_bio.length })}</p>
            </div>

            <div className="space-y-1.5">
              <Label>{t('discoverabilitySection.languagesLabel')}</Label>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGE_OPTIONS.map(l => (
                  <button key={l} type="button" onClick={() => toggleLang(l)} className={`text-xs px-2.5 py-1 rounded-full border ${form.public_languages.includes(l) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{l}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="d-acc-body">{t('discoverabilitySection.accreditationBodyLabel')}</Label>
                <Input id="d-acc-body" value={form.accreditation_body} onChange={e => setForm(f => ({ ...f, accreditation_body: e.target.value }))} placeholder={t('discoverabilitySection.accreditationBodyPlaceholder')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="d-acc-num">{t('discoverabilitySection.accreditationNumberLabel')}</Label>
                <Input id="d-acc-num" value={form.accreditation_number} onChange={e => setForm(f => ({ ...f, accreditation_number: e.target.value }))} />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border">
              <Label className="text-sm">{t('discoverabilitySection.showAccreditationLabel')}</Label>
              <Switch
                checked={form.discoverable_show_accreditation}
                onCheckedChange={v => setForm(f => ({ ...f, discoverable_show_accreditation: v }))}
                aria-label={t('discoverabilitySection.showAccreditationLabel')}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t('discoverabilitySection.focusAreasLabel')}</Label>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...FOCUS_AREA_OPTIONS, ...form.public_focus_areas])).map(fa => {
                  const on = form.public_focus_areas.includes(fa);
                  return (
                    <button
                      key={fa}
                      type="button"
                      onClick={() => setForm(f => ({
                        ...f,
                        public_focus_areas: on
                          ? f.public_focus_areas.filter(x => x !== fa)
                          : [...f.public_focus_areas, fa],
                      }))}
                      className={`text-xs px-2.5 py-1 rounded-full border ${on ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}
                    >{fa}</button>
                  );
                })}
              </div>
              <Input
                placeholder={t('discoverabilitySection.focusAreasPlaceholder')}
                maxLength={60}
                className="h-9 text-sm mt-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const v = (e.target as HTMLInputElement).value.trim();
                    if (v && !form.public_focus_areas.includes(v)) {
                      setForm(f => ({ ...f, public_focus_areas: [...f.public_focus_areas, v] }));
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t('discoverabilitySection.sessionFormatLabel')}</Label>
              <div className="flex gap-1.5">
                {SESSION_FORMAT_VALUES.map((v) => {
                  const on = form.public_session_format === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, public_session_format: v }))}
                      className={`text-xs px-3 py-1 rounded-full border ${on ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}
                    >{t(`discoverabilitySection.sessionFormats.${v}`)}</button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border">
              <Label className="text-sm">{t('discoverabilitySection.acceptingClientsLabel')}</Label>
              <Switch
                checked={form.public_accepting_clients}
                onCheckedChange={v => setForm(f => ({ ...f, public_accepting_clients: v }))}
                aria-label={t('discoverabilitySection.acceptingClientsLabel')}
              />
            </div>


            <Button onClick={saveAndGoLive} disabled={saving} className="w-full">
              {saving
                ? t('discoverabilitySection.saving')
                : justSaved
                ? t('discoverabilitySection.saved')
                : live
                ? t('discoverabilitySection.saveChanges')
                : t('discoverabilitySection.saveAndGoLive')}
            </Button>

            {live && (
              <div className="pt-3 border-t">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={deletePublicProfile}
                  disabled={saving}
                  className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  {t('discoverabilitySection.deleteProfileButton')}
                </Button>
                <p className="text-[11px] text-muted-foreground mt-1 text-center">
                  {t('discoverabilitySection.deleteProfileHint')}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

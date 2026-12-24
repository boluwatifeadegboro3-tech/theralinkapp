import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Search } from 'lucide-react';
import { FOCUS_AREAS } from '@/lib/therapistFocusAreas';
import { useSay } from '@/i18n/plain';

export { FOCUS_AREAS };

export interface DiscoverableTherapist {
  id: string;
  nickname: string | null;
  public_bio: string | null;
  public_region: string | null;
  public_modality: string | null;
  public_languages: string[] | null;
  therapist_avatar_url: string | null;
  public_photo_url?: string | null;
  public_display_name?: string | null;
  accreditation_body?: string | null;
  accreditation_number?: string | null;
  public_focus_areas?: string[] | null;
  public_session_format?: 'in_person' | 'online' | 'both' | string | null;
  public_accepting_clients?: boolean | null;
  public_client_types?: string[] | null;
  public_qualifications?: string[] | null;
  public_what_to_expect?: string | null;
  public_style_descriptors?: string[] | null;
  public_good_fit_if?: string[] | null;
  public_years_experience?: number | null;
  public_city?: string | null;
  public_country?: string | null;
  response_time_hours?: number | null;
  availability_windows?: Record<string, string[]> | null;
  intro_video_url?: string | null;
  session_formats?: string[] | null;
  therapist_modalities?: string[] | null;
  therapist_specialties?: string[] | null;
  professional_title?: string | null;
  session_length_minutes?: number | null;
  timezone?: string | null;
  therapist_how_i_work?: string | null;
  therapist_fees_note?: string | null;
  therapist_hourly_rate?: number | null;
  therapist_currency?: string | null;
  therapist_verified?: boolean | null;
  accepted_client_countries?: string[] | null;
  client_location_note?: string | null;
  lgbtq_affirming?: boolean | null;
  sliding_scale?: boolean | null;
  accessibility_notes?: string | null;
  avg_response_time_label?: string | null;
  education_details?: string | null;
  professional_memberships?: string[] | null;
  additional_certifications?: string | null;
  practice_website?: string | null;
  insurance_accepted?: string[] | null;
  cancellation_policy?: string | null;
  social_links?: { linkedin?: string; instagram?: string; twitter?: string } | null;
  free_consultation?: boolean | null;
  evening_weekend_availability?: boolean | null;
  public_pronouns?: string | null;
  years_licensed?: number | null;
  who_i_work_with?: string | null;
  first_session_expectations?: string | null;
  awards?: string | null;
  publications?: string | null;
  faith_based?: boolean | null;
  min_client_age?: number | null;
  max_client_age?: number | null;
  sliding_scale_note?: string | null;
  session_fee_min?: number | null;
  session_fee_max?: number | null;
  short_bio?: string | null;
  website_url?: string | null;
  welcome_message?: string | null;
  treatment_philosophy?: string | null;
  cultural_expertise?: string[] | null;
  therapy_types?: string[] | null;
  profile_banner_url?: string | null;
}

// FOCUS_AREAS is imported from the shared module above and re-exported.

export const MODALITIES = [
  'CBT',
  'EMDR',
  'Person-centred',
  'Psychodynamic',
  'Integrative',
  'Humanistic',
  'Schema',
];

export const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese',
  'Polish', 'Arabic', 'Urdu', 'Hindi', 'Mandarin', 'Cantonese',
];

export const UK_REGIONS = [
  'London',
  'South East',
  'South West',
  'Midlands',
  'North West',
  'North East',
  'Yorkshire',
  'Wales',
  'Scotland',
  'Northern Ireland',
];

interface Props {
  therapists: DiscoverableTherapist[];
  loading: boolean;
  renderCard: (t: DiscoverableTherapist) => React.ReactNode;
  ink: string;
  inkSoft: string;
  forestDeep: string;
  sage: string;
  cream: string;
}

export function TherapistDiscoveryPanel({
  therapists, loading, renderCard, ink, inkSoft, forestDeep, sage, cream,
}: Props) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [location, setLocation] = useState<string>(''); // '', region name, or '__online'
  const [showMore, setShowMore] = useState(false);

  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [modalities, setModalities] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [sessionFormat, setSessionFormat] = useState<'' | 'in_person' | 'online' | 'both'>('');
  const [acceptingOnly, setAcceptingOnly] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim().toLowerCase()), 200);
    return () => clearTimeout(t);
  }, [query]);

  const toggle = (arr: string[], setArr: (a: string[]) => void, v: string) => {
    setArr(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
  };

  const filtered = useMemo(() => {
    return therapists.filter(t => {
      const q = debouncedQuery;
      if (q) {
        const hay = [
          t.public_bio || '',
          t.public_modality || '',
          (t.public_focus_areas || []).join(' '),
          (t.public_languages || []).join(' '),
          (t.accepted_client_countries || []).join(' '),
          t.public_country || '',
          t.public_display_name || t.nickname || '',
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (location === '__online') {
        const f = (t.public_session_format || 'both').toString();
        if (f !== 'online' && f !== 'both') return false;
      } else if (location) {
        const locHay = [
          t.public_region || '',
          t.public_country || '',
          ...(t.accepted_client_countries || []),
        ].join(' ').toLowerCase();
        if (!locHay.includes(location.toLowerCase())) return false;
      }
      if (focusAreas.length > 0) {
        const tf = (t.public_focus_areas || []).map(s => s.toLowerCase());
        if (!focusAreas.some(f => tf.includes(f.toLowerCase()))) return false;
      }
      if (modalities.length > 0) {
        const m = (t.public_modality || '').toLowerCase();
        if (!modalities.some(x => m.includes(x.toLowerCase()))) return false;
      }
      if (languages.length > 0) {
        const tl = (t.public_languages || []).map(s => s.toLowerCase());
        if (!languages.some(l => tl.includes(l.toLowerCase()))) return false;
      }
      if (sessionFormat) {
        const f = (t.public_session_format || 'both').toString();
        if (sessionFormat === 'both') {
          if (f !== 'both') return false;
        } else if (f !== sessionFormat && f !== 'both') {
          return false;
        }
      }
      if (acceptingOnly && t.public_accepting_clients === false) return false;
      return true;
    });
  }, [therapists, debouncedQuery, location, focusAreas, modalities, languages, sessionFormat, acceptingOnly]);

  const chipBase = 'text-xs px-2.5 py-1 rounded-full border transition-colors';
  const chipOn = { background: forestDeep, color: cream, borderColor: forestDeep };
  const chipOff = { background: cream, color: ink, borderColor: 'hsl(var(--card-border))' };

  // Quick-pick labels are translated for display, but therapists' stored
  // public_focus_areas always use the canonical English FOCUS_AREAS strings
  // (src/lib/therapistFocusAreas.ts) — filtering on the translated label
  // itself matched nothing, in every locale including English for the two
  // picks below whose label text never equalled a real stored tag.
  const QUICK_PICKS: { label: string; values: string[] }[] = [
    { label: t('therapistDiscoveryPanel.quickPickOptions.anxiety'), values: ['Anxiety'] },
    { label: t('therapistDiscoveryPanel.quickPickOptions.depression'), values: ['Depression'] },
    { label: t('therapistDiscoveryPanel.quickPickOptions.trauma'), values: ['Trauma'] },
    { label: t('therapistDiscoveryPanel.quickPickOptions.relationships'), values: ['Relationships'] },
    { label: t('therapistDiscoveryPanel.quickPickOptions.grief'), values: ['Grief & loss'] },
    { label: t('therapistDiscoveryPanel.quickPickOptions.stressBurnout'), values: ['Stress', 'Burnout'] },
  ];
  const countryOptions = useMemo(() => {
    const countries = new Set<string>();
    for (const t of therapists) {
      if (t.public_country) countries.add(t.public_country);
      for (const c of t.accepted_client_countries || []) countries.add(c);
    }
    return Array.from(countries).sort((a, b) => a.localeCompare(b)).slice(0, 40);
  }, [therapists]);

  const activeFilterCount =
    focusAreas.length + modalities.length + languages.length + (sessionFormat ? 1 : 0) + (acceptingOnly ? 1 : 0) + (location ? 1 : 0);
  const clearAll = () => {
    setQuery(''); setLocation(''); setFocusAreas([]); setModalities([]); setLanguages([]); setSessionFormat(''); setAcceptingOnly(false);
  };

  return (
    <div>
      <div
        className="rounded-2xl p-4 sm:p-5 mb-6 space-y-4"
        style={{ background: cream, border: '1px solid hsl(var(--card-border))' }}
      >
        {/* Search + location */}
        <div
            className="flex items-center gap-2 rounded-full px-4 py-2.5"
            style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: forestDeep }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('therapistDiscoveryPanel.searchPlaceholder')}
              className="flex-1 min-w-0 bg-transparent outline-none text-[14px] placeholder:opacity-60"
              style={{ color: ink }}
              aria-label={t('therapistDiscoveryPanel.searchAriaLabel')}
            />
          </div>

        {/* Quick picks: one tidy row that scrolls sideways on phones */}
        <div>
          <div className="text-[12px] mb-2" style={{ color: inkSoft }}>{t('therapistDiscoveryPanel.quickPicks')}</div>
          <div className="flex gap-1.5 overflow-x-auto sm:flex-wrap -mx-1 px-1 pb-1">
            {QUICK_PICKS.map((q) => {
              const on = q.values.some(v => focusAreas.includes(v));
              return (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => setFocusAreas(on
                    ? focusAreas.filter(x => !q.values.includes(x))
                    : [...focusAreas, ...q.values.filter(v => !focusAreas.includes(v))])}
                  className={`${chipBase} whitespace-nowrap shrink-0`}
                  style={on ? chipOn : chipOff}
                >{q.label}</button>
              );
            })}
            <button
              type="button"
              onClick={() => setAcceptingOnly(v => !v)}
              className={`${chipBase} whitespace-nowrap shrink-0`}
              style={acceptingOnly ? chipOn : chipOff}
            >{t('therapistDiscoveryPanel.acceptingClients')}</button>
            <button
              type="button"
              aria-pressed={location === '__online'}
              onClick={() => setLocation(l => (l === '__online' ? '' : '__online'))}
              className={`${chipBase} whitespace-nowrap shrink-0`}
              style={location === '__online' ? chipOn : chipOff}
            >{t('therapistDiscoveryPanel.onlineChip', 'Online')}</button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1 border-t" style={{ borderColor: 'hsl(var(--card-border))' }}>
          <button
            type="button"
            onClick={() => setShowMore(s => !s)}
            className="inline-flex items-center gap-1 text-[13px] pt-3"
            style={{ color: forestDeep }}
            aria-expanded={showMore}
          >
            {t('therapistDiscoveryPanel.moreFilters')}
            <ChevronDown
              className="h-4 w-4 transition-transform"
              style={{ transform: showMore ? 'rotate(180deg)' : 'none' }}
            />
          </button>
          {activeFilterCount > 0 && (
            <button type="button" onClick={clearAll} className="text-[13px] pt-3 underline-offset-4 hover:underline" style={{ color: inkSoft }}>
              {say('Clear filters')}
            </button>
          )}
        </div>
      </div>

      {showMore && (
        <div
          className="rounded-2xl p-4 mb-4 space-y-4"
          style={{ background: cream, border: '1px solid hsl(var(--card-border))' }}
        >
          <div>
            <div className="text-[12px] mb-2" style={{ color: inkSoft }}>{t('therapistDiscoveryPanel.where', 'Where')}</div>
            <div className="flex flex-wrap gap-1.5">
              {[...countryOptions, ...UK_REGIONS].map((c) => {
                const on = location === c;
                return (
                  <button key={c} type="button" aria-pressed={on} onClick={() => setLocation(on ? '' : c)} className={chipBase} style={on ? chipOn : chipOff}>{say(c)}</button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="text-[12px] mb-2" style={{ color: inkSoft }}>{t('therapistDiscoveryPanel.whatTheyHelpWith')}</div>
            <div className="flex flex-wrap gap-1.5">
              {FOCUS_AREAS.map(f => {
                const on = focusAreas.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggle(focusAreas, setFocusAreas, f)}
                    className={chipBase}
                    style={on ? chipOn : chipOff}
                  >{say(f)}</button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[12px] mb-2" style={{ color: inkSoft }}>{t('therapistDiscoveryPanel.modality')}</div>
            <div className="flex flex-wrap gap-1.5">
              {MODALITIES.map(m => {
                const on = modalities.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggle(modalities, setModalities, m)}
                    className={chipBase}
                    style={on ? chipOn : chipOff}
                  >{say(m)}</button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[12px] mb-2" style={{ color: inkSoft }}>{t('therapistDiscoveryPanel.languagesSpoken')}</div>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map(l => {
                const on = languages.includes(l);
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => toggle(languages, setLanguages, l)}
                    className={chipBase}
                    style={on ? chipOn : chipOff}
                  >{say(l)}</button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div>
              <div className="text-[12px] mb-2" style={{ color: inkSoft }}>{t('therapistDiscoveryPanel.sessionFormat')}</div>
              <div className="flex gap-1.5">
                {[
                  { v: '', l: t('therapistDiscoveryPanel.any') },
                  { v: 'in_person', l: t('therapistDiscoveryPanel.inPerson') },
                  { v: 'online', l: t('therapistDiscoveryPanel.online') },
                  { v: 'both', l: t('therapistDiscoveryPanel.both') },
                ].map(({ v, l }) => {
                  const on = sessionFormat === v;
                  return (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setSessionFormat(v as any)}
                      className={chipBase}
                      style={on ? chipOn : chipOff}
                    >{say(l)}</button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2 text-[13px] cursor-pointer ml-auto" style={{ color: ink }}>
              <input
                type="checkbox"
                checked={acceptingOnly}
                onChange={(e) => setAcceptingOnly(e.target.checked)}
                className="h-4 w-4 accent-current"
                style={{ accentColor: forestDeep }}
              />
              {t('therapistDiscoveryPanel.acceptingNewClients')}
            </label>
          </div>
        </div>
      )}

      {/* Results */}
      {!loading && therapists.length > 0 && (
        <p className="text-[13px] mb-3" style={{ color: inkSoft }}>
          {filtered.length === 1 ? say('1 therapist') : say('{{number}} therapists', { number: filtered.length })}
        </p>
      )}
      {loading ? (
        <div className="text-center py-12 text-[14px]" style={{ color: inkSoft }}>
          {t('therapistDiscoveryPanel.loading')}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="rounded-2xl p-6 text-center max-w-2xl mx-auto"
          style={{ background: cream, border: '1px solid hsl(var(--card-border))' }}
        >
          <p
            className="text-[15px] leading-relaxed"
            style={{ color: inkSoft }}
          >
            {t('therapistDiscoveryPanel.noMatchesShort', 'None open to new clients yet. Try the directories below.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(renderCard)}
        </div>
      )}
    </div>
  );
}

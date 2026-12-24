import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSay, inEnglish, type Say } from '@/i18n/plain';

export interface TherapistDetails {
  display_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  modality?: string | null;
  pronouns?: string | null;
  region?: string | null;
  languages?: string[];
  focus_areas?: string[];
  session_format?: string | null;
  qualifications?: string[];
  years_experience?: number | null;
  how_i_work?: string | null;
  verified?: boolean;
}

const FORMAT_LABEL: Record<string, string> = { online: 'Online', in_person: 'In person', both: 'Online and in person', hybrid: 'Online and in person' };

/** The rows a client sees; exported so the choice of what is shown stays tested. */
export function therapistDetailRows(d: TherapistDetails, say: Say = inEnglish): { label: string; value: string }[] {
  const list = (items?: string[]) => (items ?? []).map((item) => item.trim()).filter(Boolean).join(', ');
  return [
    { label: say('Title'), value: [d.modality, d.pronouns].filter(Boolean).join(' · ') },
    { label: say('Experience'), value: d.years_experience && d.years_experience > 0 ? say('Years in practice: {{number}}', { number: d.years_experience }) : '' },
    { label: say('Qualifications'), value: list(d.qualifications) },
    { label: say('Works with'), value: list(d.focus_areas) },
    { label: say('Sessions'), value: d.session_format ? say(FORMAT_LABEL[d.session_format] ?? d.session_format) : '' },
    { label: say('Languages'), value: list(d.languages) },
    { label: say('Based in'), value: d.region ?? '' },
  ].filter((row) => row.value);
}

/** What the therapist wrote about themselves at sign-up, for the client connected to them. Folded by default. */
export function AboutMyTherapist({ therapistUserId, name }: { therapistUserId: string; name: string }) {
  const say = useSay();
  const { data } = useQuery({
    queryKey: ['connected-therapist-details', therapistUserId],
    queryFn: async () => {
      const { data: details, error } = await supabase.rpc('get_connected_therapist_details', { p_therapist_user_id: therapistUserId });
      if (error) throw error;
      return (details ?? null) as TherapistDetails | null;
    },
  });
  if (!data) return null;
  const rows = therapistDetailRows(data, say);
  if (!rows.length && !data.bio && !data.how_i_work) return null;
  return (
    <details className="group rounded-2xl border border-border bg-card">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {say('About {{name}}', { name })}
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-5 border-t border-border px-4 py-5">
        {data.bio && <p className="text-[15px] leading-relaxed text-foreground">{data.bio}</p>}
        {data.how_i_work && (
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{say('What sessions are like')}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{data.how_i_work}</p>
          </div>
        )}
        {rows.length > 0 && (
          <dl className="grid gap-4 sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label}>
                <dt className="font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{row.label}</dt>
                <dd className="mt-1 break-words text-[15px] leading-relaxed text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </details>
  );
}

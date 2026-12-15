import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Textarea } from '@/components/ui/textarea';
import { BrandLoader } from '@/components/BrandLoader';
import { isValidAppRoute } from '@/lib/appRoutes';

export interface GetBackResponse {
  reflection: string;
  stands_out?: string;
  worth_knowing?: string;
  ready?: { label: string; text: string } | null;
  this_week?: string;
  next_step?: { label: string; route: string };
  severity?: number;
}

/** Fixed, Moment-specific back-up lines for when the AI reply is unavailable. */
const FALLBACKS: Record<string, { worth_knowing: string; this_week: string }> = {
  lonely_letter: {
    worth_knowing: 'Most people are glad to hear from someone who misses them. Worrying about being a bother is very common, and usually wrong.',
    this_week: 'Send one short message to the person you wrote to, or someone like them.',
  },
  moment_low: {
    worth_knowing: 'Mood often lifts after small actions, not before. Doing one small thing counts, even if it does not feel different yet.',
    this_week: 'Repeat the small action you chose once a day this week.',
  },
  numb_write: {
    worth_knowing: 'Numbness is often the mind turning the volume down after too much. It usually eases with small, steady contact with what you care about.',
    this_week: 'Do one small thing linked to what you care about each day.',
  },
  faraway_anchors: {
    worth_knowing: 'Feeling unreal or far away is a common stress response. Plain facts and strong sensations help the mind settle back.',
    this_week: 'Keep your sentence somewhere you can see it, and use it when the feeling starts.',
  },
  moment_ground_complete: {
    worth_knowing: 'Using your senses pulls attention back to the present, which gives your body a chance to settle.',
    this_week: 'Practise this once when you are calm, so it is easier when you need it.',
  },
  anger_vent: {
    worth_knowing: 'Anger usually points at something that matters to you. Saying it calmly later is more likely to get you what you want.',
    this_week: 'Use your calm sentence once you have had some space.',
  },
  grief_letter: {
    worth_knowing: 'Grief is love with nowhere to go. Keeping a bond in small ways is healthy, not a sign of being stuck.',
    this_week: 'Choose one small way to remember them, and do it once this week.',
  },
};
const DEFAULT_FALLBACK = {
  worth_knowing: 'Putting it into words makes it easier to see which part you can act on.',
  this_week: 'Come back to what you wrote in a few days and notice what has changed.',
};

function Section({ label, children, first }: { label: string; children: ReactNode; first?: boolean }) {
  return (
    <div className={first ? '' : 'mt-4 border-t border-forest-foreground/15 pt-4'}>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.13em] text-forest-foreground/75">{label}</h3>
      <div className="mt-1.5 text-[15px] leading-6">{children}</div>
    </div>
  );
}

/** What the person gets back from what they wrote in a Moment. */
export function WhatYouGetBack({ response, loading, toolType }: { response: GetBackResponse | null; loading: boolean; toolType?: string }) {
  const { t } = useTranslation('moments');
  const [draft, setDraft] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  if (loading && !response) {
    return (
      <div role="status" className="mt-5 flex w-full max-w-md items-center gap-3 rounded-3xl bg-forest px-5 py-4 text-left text-forest-foreground">
        <BrandLoader className="h-4 w-4" />
        <span className="text-[14px]">{t('getBack.reading', 'Reading what you wrote…')}</span>
      </div>
    );
  }
  if (!response) return null;

  if (response.severity && response.severity >= 4) {
    return (
      <div role="status" className="mt-5 w-full max-w-md rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-left">
        <p className="text-[15px] leading-6 text-foreground">{response.reflection}</p>
        {response.next_step && isValidAppRoute(response.next_step.route) && (
          <Link to={response.next_step.route} className="mt-2 inline-block text-sm font-medium text-destructive underline underline-offset-2">
            {response.next_step.label}
          </Link>
        )}
      </div>
    );
  }

  const fallback = (toolType && FALLBACKS[toolType]) || DEFAULT_FALLBACK;
  const standsOut = response.stands_out || response.reflection;
  const worthKnowing = response.worth_knowing || fallback.worth_knowing;
  const thisWeek = response.this_week || fallback.this_week;
  const ready = response.ready && response.ready.text ? response.ready : null;
  const readyText = draft ?? ready?.text ?? '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(readyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard can be blocked; the text is still on screen to select */ }
  };

  return (
    <section aria-labelledby="get-back-title" className="mt-5 w-full max-w-md rounded-3xl bg-forest p-5 text-left text-forest-foreground">
      <h2 id="get-back-title" className="sr-only">{t('getBack.title', 'What you get back')}</h2>
      <Section first label={t('getBack.standsOut', 'What stands out')}><p>{standsOut}</p></Section>
      <Section label={t('getBack.worthKnowing', 'Worth knowing')}><p>{worthKnowing}</p></Section>
      {ready && (
        <Section label={ready.label}>
          {editing ? (
            <Textarea
              value={readyText}
              onChange={(e) => setDraft(e.target.value)}
              aria-label={ready.label}
              className="min-h-[96px] rounded-2xl border-forest-foreground/30 bg-forest-foreground/10 text-[15px] text-forest-foreground"
            />
          ) : (
            <p className="rounded-2xl bg-forest-foreground/10 p-3">{readyText}</p>
          )}
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={copy} className="flex-1 rounded-full bg-forest-foreground px-4 py-2.5 text-[14px] font-semibold text-forest">
              {copied ? t('getBack.copied', 'Copied') : t('getBack.copy', 'Copy')}
            </button>
            <button type="button" onClick={() => setEditing((v) => !v)} aria-pressed={editing} className="flex-1 rounded-full border border-forest-foreground/40 px-4 py-2.5 text-[14px] font-semibold">
              {editing ? t('getBack.doneEditing', 'Done') : t('getBack.edit', 'Edit')}
            </button>
          </div>
        </Section>
      )}
      <Section label={t('getBack.thisWeek', 'This week')}><p>{thisWeek}</p></Section>
      {response.next_step && isValidAppRoute(response.next_step.route) && (
        <Link to={response.next_step.route} className="mt-4 inline-block text-[14px] font-semibold underline underline-offset-2">
          {response.next_step.label}
        </Link>
      )}
    </section>
  );
}

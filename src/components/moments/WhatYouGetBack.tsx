import { useReading } from '@/hooks/useReading';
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
    worth_knowing: 'Numbness can be a way of coping. It can also have a medical cause, so tell a doctor if it lasts.',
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
  overthinking_reset: {
    worth_knowing: "Thinking longer rarely makes a decision clearer. A small first step usually gives you more information than another hour of thinking.",
    this_week: "Take the first step you wrote before thinking about it again.",
  },
  spiralling_check: {
    worth_knowing: "A spiral feels like a prediction, but it is a feeling about the future. What you actually know is usually much smaller.",
    this_week: "When the spiral starts, read your sentence about what you actually know.",
  },
  anxious_write: {
    worth_knowing: "Writing a worry down and setting a time to deal with it takes away some of its pull right now.",
    this_week: "Give the worry ten minutes at a set time each day, and no more.",
  },
  bad_dream_note: {
    worth_knowing: 'Nightmares are common, and they can be treated. Having one says nothing about how strong you are.',
    this_week: 'If the same dream comes back, try changing how it ends, by day, when you are awake and calm.',
  },
  cant_sleep_write: {
    worth_knowing: "Your mind keeps reminding you of things it fears you will forget. Writing them down lets it stop.",
    this_week: "Write tomorrow's list before bed each night this week.",
  },
  after_argument_step: {
    worth_knowing: "Most arguments are about feeling unheard. Repair works best when it starts with what you understood, not who was right.",
    this_week: "Pick a calm moment and use your opening line.",
  },
  all_or_nothing_middle: {
    worth_knowing: "\"All or nothing\" usually ends in nothing. A middle option is still real progress.",
    this_week: "When you notice \"all or nothing\", choose the middle option instead.",
  },
  ashamed_kind_words: {
    worth_knowing: "Shame says \"I am bad\". Guilt says \"I did something I regret\". Guilt can be repaired, and you are not the worst thing you did.",
    this_week: "Read your kind words back to yourself once a day.",
  },
  ask_for_help_words: {
    worth_knowing: "Most people like being asked for specific help. A clear, small ask is easier to say yes to.",
    this_week: "Send your request, or one smaller version of it.",
  },
  control_circle: {
    worth_knowing: "Worrying about what you cannot control drains the energy you need for what you can.",
    this_week: "Each day, do one thing from inside your circle.",
  },
  disappointing_people_check: {
    worth_knowing: "You cannot keep everyone happy all the time. Disappointing someone is not the same as hurting them.",
    this_week: "Notice one time you said yes only to avoid disappointing someone.",
  },
  no_reply: {
    worth_knowing: 'A silence tells you very little. The mind would rather have bad news than no news, so it fills the gap.',
    this_week: 'Choose two times a day for looking at your messages, and leave them alone in between.',
  },
  switch_off_work: {
    worth_knowing: 'A task you have written down with its next step is easier for the mind to let go of. That is why a clear last line at work helps the evening.',
    this_week: 'Before you stop work, write the first thing you will do tomorrow.',
  },
  about_to_snap: {
    worth_knowing: 'Anger fades sooner when your body calms down than when you let it out. Twenty minutes apart is often enough to talk.',
    this_week: 'Agree with the people at home what you will say when you need a minute, before you need it.',
  },
  waiting_for_news: {
    worth_knowing: 'Waiting can be harder than bad news, because there is nothing to do yet. It helps to know when the answer can come and when you will look.',
    this_week: 'Look only at the times you chose, and ask about it once if the day has passed.',
  },
  dreading_one_step: {
    worth_knowing: "Dread is usually worse than the thing itself. Starting, even for two minutes, often shrinks it.",
    this_week: "Do your first step before the end of the day.",
  },
  ex_unsent_message: {
    worth_knowing: "Writing it without sending gives the feelings somewhere to go without restarting the hurt.",
    this_week: "When you want to message them, read your sentence instead.",
  },
  ex_whole_picture: {
    worth_knowing: "Memory tends to keep the good parts after a breakup. Seeing the whole picture helps you move on.",
    this_week: "When you miss them, read your reminder.",
  },
  exam_nerves_focus: {
    worth_knowing: "Some nerves help you focus. A small, clear plan uses that energy instead of fighting it.",
    this_week: "Start each study session with one small, clear task.",
  },
  fear_of_failure_step: {
    worth_knowing: "Fear of failing often stops people more than failing itself. Small tries build confidence faster than waiting to feel ready.",
    this_week: "Take your brave step, then notice what actually happened.",
  },
  feeling_stuck_step: {
    worth_knowing: "Feeling stuck usually lifts after action, not before. The first move only needs to be small.",
    this_week: "Do your tiny move once a day this week.",
  },
  guilty_repair: {
    worth_knowing: "Guilt is useful when it leads to repair. Once you have done what you can, you are allowed to let it go.",
    this_week: "Do your repair, then let the guilt rest.",
  },
  heartbreak_kind_thing: {
    worth_knowing: "Heartbreak hurts like physical pain because the brain treats loss in a similar way. It eases with time and small care.",
    this_week: "Do one kind thing for yourself every day this week.",
  },
  homesick_connection: {
    worth_knowing: "Homesickness shows how much people and places matter to you. Small, regular contact helps more than one long call.",
    this_week: "Send one short message home a few times this week.",
  },
  jealous_wish: {
    worth_knowing: "Jealousy often points at something you want for yourself. That makes it useful information.",
    this_week: "Take one small step towards what you want.",
  },
  life_figured_out_values: {
    worth_knowing: "Most people do not have life figured out. Living by what matters to you is a better guide than a fixed plan.",
    this_week: "Do one thing this week that fits what you value.",
  },
  not_enough_done_list: {
    worth_knowing: "Rest and small tasks count. Noticing what you did helps more than counting what you did not.",
    this_week: "At the end of each day, write down three things you did.",
  },
  overthinking_rest: {
    worth_knowing: "Overthinking is tiring. A break is not giving up; it lets your mind come back fresher.",
    this_week: "Give your mind one proper break each day.",
  },
  rest_guilt_permission: {
    worth_knowing: "Rest is part of doing well, not a reward for it.",
    this_week: "Rest once this week without making up for it afterwards.",
  },
  custom_moment: {
    worth_knowing: "Breaking a hard situation into the part you can act on and the part you cannot makes it lighter to carry.",
    this_week: "Do your next step, then look at the rest again at the time you chose.",
  },
  restless_next_step: {
    worth_knowing: "Restlessness is energy looking for somewhere to go. Moving your body usually settles it faster than sitting still.",
    this_week: "When restlessness starts, do your move first.",
  },
  saying_no_words: {
    worth_knowing: "Saying no to one thing is saying yes to something else, often your own time and health.",
    this_week: "Use your words once this week, even for something small.",
  },
  self_doubt_reframe: {
    worth_knowing: "Self-doubt pays attention to mistakes and ignores evidence. A fair view includes both.",
    this_week: "Each day, note one thing you did well.",
  },
  self_kindness_reply: {
    worth_knowing: "Being kind to yourself makes it easier to change, not harder.",
    this_week: "When the harsh voice starts, answer it with your kind reply.",
  },
  starting_again_plan: {
    worth_knowing: "A slip is part of change, not the end of it. Starting again smaller is how most people get there.",
    this_week: "Take your next step, even if it is smaller than before.",
  },
  tearful_name_it: {
    worth_knowing: "Crying helps some people, some of the time. You don't need to know why it came.",
    this_week: "Notice when tears come this week, and what they were about.",
  },
  worst_best_likely: {
    worth_knowing: "The worst case feels most likely when you are anxious, but it rarely is.",
    this_week: "When you catch yourself picturing the worst, ask what is most likely.",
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
  const { read } = useReading();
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
  const worthKnowing = response.worth_knowing || read(fallback.worth_knowing);
  const thisWeek = response.this_week || read(fallback.this_week);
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

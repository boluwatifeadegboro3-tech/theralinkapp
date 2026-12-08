import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SkillPracticeModal } from '@/components/skills';
import { useSkillPractice, type Skill } from '@/hooks/useSkillPractice';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { finishFocusStep } from '@/lib/focusActionPlan';

/** Practising a skill this many times counts it as learned. */
const LEARNED_AT = 5;

/** Skills added in the December 2026 content pass, marked New in the list. */
const NEW_SKILLS = new Set([
  '3-Minute Breathing Space', 'Five-Step Problem-Solving', 'Worry Postponement', 'Unhooking From a Thought',
  'Three Good Things', 'Savouring a Good Moment', 'Plan One Pleasant Thing', 'Short Muscle Relaxation',
  'Asking for What You Need', 'Wind-Down for Sleep',
]);

/** Skills grouped by what they help with, in plain words rather than clinical categories. */
const PRACTICE_GROUPS: { id: string; label: string; hint: string; categories: Skill['category'][] }[] = [
  { id: 'breathing', label: 'Breathing', hint: 'Slow your breath to settle your body.', categories: ['breathing'] },
  { id: 'thoughts', label: 'Thoughts', hint: 'Step back from worries and unhelpful thinking.', categories: ['cognitive'] },
  { id: 'dayToDay', label: 'Feeling better day to day', hint: 'Small habits that lift mood and energy over time.', categories: ['emotional', 'behavioral'] },
  { id: 'body', label: 'Calming the body', hint: 'Grounding skills for when your body is on alert.', categories: ['grounding'] },
  { id: 'people', label: 'People and boundaries', hint: 'Say what you need and handle hard conversations.', categories: ['social'] },
];

/**
 * The "practise again" half of the Toolkit: repeatable skills you build up
 * over time, as opposed to the one-off tools you open in a hard moment.
 */
export function SkillsPanel({ initialSearch = '', openSkillId = null, onOpened }: { initialSearch?: string; openSkillId?: string | null; onOpened?: () => void } = {}) {
  const { t, i18n } = useTranslation('skills');
  const { user } = useAuth();
  const { skills, isLoading, logPractice, getSkillPracticeCount } = useSkillPractice();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();
  const [search, setSearch] = useState(initialSearch);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Opened from Today's Focus: finishing the practice counts the step done.
  const focusStepId = params.get('from') === 'right_now' ? params.get('step') : null;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seeds editable search state from a prop whenever it changes; search is otherwise freely user-edited, not purely derivable
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Opening a skill straight from the finder: start the practice itself
  // rather than dropping the person into a filtered list.
  useEffect(() => {
    if (!openSkillId) return;
    const match = skills.find((skill) => skill.id === openSkillId);
    if (!match) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to skills arriving asynchronously elsewhere, not a simple render-derivable value
    setSelectedSkill(match);
    setIsModalOpen(true);
    onOpened?.();
  }, [openSkillId, skills, onOpened]);

  const filtered = skills.filter((skill) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query || skill.name.toLowerCase().includes(query) || skill.description.toLowerCase().includes(query);
    return matchesSearch;
  });

  const handleComplete = async (data: { skillId: string; durationSeconds: number; notes?: string; confidenceRating?: number }) => {
    await logPractice(data);
    if (!user) return;
    if (focusStepId) {
      const next = await finishFocusStep(focusStepId, user.id);
      navigate(next ?? '/dashboard');
    }
    const { data: practiceLogs } = await supabase.from('skill_practice_log').select('skill_id').eq('user_id', user.id);
    await checkAndUnlockAchievements({
      skillCount: new Set(practiceLogs?.map((p) => p.skill_id) || []).size,
      skillPractice: practiceLogs?.length || 0,
    });
  };

  const query = search.trim();
  const suggestion = (() => {
    const inProgress = skills.find((skill) => {
      const n = getSkillPracticeCount(skill.id);
      return n > 0 && n < LEARNED_AT;
    });
    return inProgress ?? skills.find((skill) => NEW_SKILLS.has(skill.name) && getSkillPracticeCount(skill.id) === 0) ?? skills.find((skill) => getSkillPracticeCount(skill.id) === 0) ?? null;
  })();

  const open = (skill: Skill) => {
    setSelectedSkill(skill);
    setIsModalOpen(true);
  };

  const statusFor = (skillId: string) => {
    const n = getSkillPracticeCount(skillId);
    if (n >= LEARNED_AT) return { text: t('skillsPanel.status.learned', 'Learned'), className: 'bg-sage-pale text-forest' };
    if (n > 0) return { text: t('skillsPanel.status.progress', { count: n, total: LEARNED_AT, defaultValue: '{{count}} of {{total}}' }), className: 'bg-muted text-foreground' };
    return { text: t('skillsPanel.status.notYet', 'Not yet'), className: 'text-muted-foreground' };
  };

  const row = (skill: Skill) => {
    const st = statusFor(skill.id);
    return (
      <li key={skill.id}>
        <button
          type="button"
          onClick={() => open(skill)}
          className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-semibold text-foreground">{skill.name}</span>
              {NEW_SKILLS.has(skill.name) && <span className="rounded-md bg-sage-pale px-1.5 py-0.5 text-[11px] font-semibold text-forest">{t('skillsPanel.new', 'New')}</span>}
            </span>
            <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
              {t('skillsPanel.minutes', { count: skill.duration_minutes, defaultValue: '{{count}} min' })} · {skill.description}
            </span>
          </span>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold ${st.className}`}>{st.text}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </li>
    );
  };

  return (
    <div className="space-y-7">
      <section aria-labelledby="practice-how" className="rounded-3xl border border-card-border bg-card p-5 sm:p-6">
        <h3 id="practice-how" className="font-display text-[22px] leading-tight text-foreground">{t('skillsPanel.howTitle', 'How daily practice works')}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{t('skillsPanel.howBody', "Skills are like exercise for your mind. Practise on calm days so they're ready on hard ones.")}</p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            t('skillsPanel.howStep1', 'Pick a skill'),
            t('skillsPanel.howStep2', 'Practise for about 5 minutes, a few times a week'),
            t('skillsPanel.howStep3', { total: LEARNED_AT, defaultValue: 'Say how it went. After {{total}} practices it is yours' }),
          ].map((text, i) => (
            <li key={text} className="flex items-start gap-3 text-[14px] leading-snug text-foreground">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-[13px] font-semibold text-cream" aria-hidden="true">{i + 1}</span>
              <span className="pt-1">{text}</span>
            </li>
          ))}
        </ol>
      </section>

      {suggestion && !query && (
        <button
          type="button"
          onClick={() => open(suggestion)}
          className="flex w-full items-center gap-4 rounded-3xl bg-forest p-5 text-left text-cream transition-colors hover:bg-forest/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-medium text-cream/80">{t('skillsPanel.suggested', 'Suggested for you')}</span>
            <span className="mt-0.5 block font-display text-[22px] leading-tight">{suggestion.name}</span>
            <span className="mt-1 block text-[13px] text-cream/80">
              {t('skillsPanel.minutes', { count: suggestion.duration_minutes, defaultValue: '{{count}} min' })}
              {getSkillPracticeCount(suggestion.id) > 0 && ` · ${t('skillsPanel.practisedOf', { count: getSkillPracticeCount(suggestion.id), total: LEARNED_AT, defaultValue: 'Practised {{count}} of {{total}}' })}`}
            </span>
          </span>
          <span className="shrink-0 rounded-2xl bg-cream px-4 py-2.5 text-[14px] font-semibold text-forest">{t('skillsPanel.start', 'Start')}</span>
        </button>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          placeholder={t('skillsPanel.searchPlaceholder')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-11 rounded-xl pl-9"
          aria-label={t('skillsPanel.searchAriaLabel')}
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">{t('skillsPanel.noMatch')}</p>
          {search && (
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => setSearch('')}>
              {t('skillsPanel.clearSearch')}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-7">
          {PRACTICE_GROUPS.map((groupDef) => {
            const group = filtered.filter((skill) => groupDef.categories.includes(skill.category));
            if (group.length === 0) return null;
            return (
              <section key={groupDef.id} aria-labelledby={`skills-${groupDef.id}`}>
                <h3 id={`skills-${groupDef.id}`} className="font-display text-[21px] leading-tight text-foreground">{t(`skillsPanel.groups.${groupDef.id}`, groupDef.label)}</h3>
                {(i18n.language ?? 'en').startsWith('en') && <p className="mt-0.5 text-[14px] text-muted-foreground">{groupDef.hint}</p>}
                <ul className="mt-2 divide-y divide-border/60 rounded-2xl border border-card-border bg-card px-1">
                  {group.map(row)}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <SkillPracticeModal
        skill={selectedSkill}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedSkill(null);
        }}
        onComplete={handleComplete}
      />
      <AchievementUnlockModal achievement={newlyUnlocked} onClose={dismissNewlyUnlocked} />
    </div>
  );
}

import { useSay } from '@/i18n/plain';
import { useReading } from '@/hooks/useReading';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SkillPracticeModal } from '@/components/skills';
import { momentImageForPath } from '@/lib/momentImages';
import { useSkillPractice, type Skill } from '@/hooks/useSkillPractice';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { finishFocusStep } from '@/lib/focusActionPlan';

/** Practising a skill this many times counts it as learned. */
const LEARNED_AT = 5;

/** Skills grouped by what they help with, in plain words. */
const PRACTICE_GROUPS: { id: string; label: string; categories: Skill['category'][] }[] = [
  { id: 'breathing', label: 'Breathing', categories: ['breathing'] },
  { id: 'body', label: 'Calming the body', categories: ['grounding'] },
  { id: 'thoughts', label: 'Thoughts', categories: ['cognitive'] },
  { id: 'feelings', label: 'Feelings and everyday habits', categories: ['emotional', 'behavioral'] },
  { id: 'people', label: 'People', categories: ['social'] },
];

/** Calm photos (the same set the Moments use), picked per group so tiles vary. */
const GROUP_IMAGES: Record<string, string[]> = {
  breathing: ['/moments/racing-heart', '/moments/anxious', '/moments/spiralling'],
  grounding: ['/moments/ground', '/moments/sensory-overload', '/moments/faraway'],
  cognitive: ['/moments/overthinking-exhaustion', '/moments/self-doubt', '/moments/worst-best-likely'],
  emotional: ['/moments/low', '/moments/rest-guilt', '/moments/homesick', '/moments/too-hard-on-yourself'],
  behavioral: ['/moments/starting-again', '/moments/feeling-stuck', '/moments/cant-sleep'],
  social: ['/moments/saying-no', '/moments/asking-for-help', '/moments/after-argument'],
};
const imageFor = (category: string, index: number) => {
  const list = GROUP_IMAGES[category] ?? GROUP_IMAGES.breathing;
  return momentImageForPath(list[index % list.length]);
};


/**
 * The "practise again" half of the Toolkit: repeatable skills you build up
 * over time, as opposed to the one-off tools you open in a hard moment.
 */
export function SkillsPanel({ initialSearch = '', openSkillId = null, onOpened }: { initialSearch?: string; openSkillId?: string | null; onOpened?: () => void } = {}) {
  const { read } = useReading();
  const { t, i18n } = useTranslation('skills');
  const say = useSay();
  const { user } = useAuth();
  const { skills, isLoading, logPractice, getSkillPracticeCount } = useSkillPractice();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Opened from Today's Focus: finishing the practice counts the step done.
  const focusStepId = params.get('from') === 'right_now' ? params.get('step') : null;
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

  const open = (skill: Skill) => {
    setSelectedSkill(skill);
    setIsModalOpen(true);
  };
  const progress = (id: string) => {
    const n = getSkillPracticeCount(id);
    if (n >= LEARNED_AT) return t('skillsPanel.learned', 'Learned');
    if (n > 0) return t('skillsPanel.progressOf', { count: n, total: LEARNED_AT, defaultValue: '{{count}} of {{total}}' });
    return null;
  };
  // One skill to start with: something already begun, otherwise the first not yet tried.
  const suggestion = skills.find((s) => { const n = getSkillPracticeCount(s.id); return n > 0 && n < LEARNED_AT; })
    ?? skills.find((s) => getSkillPracticeCount(s.id) === 0) ?? null;

  const tile = (skill: Skill, index: number) => {
    const img = imageFor(skill.category, index);
    const p = progress(skill.id);
    return (
      <button
        key={skill.id}
        type="button"
        onClick={() => open(skill)}
        className="on-photo tap group relative flex h-[200px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-card-border bg-card text-left shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {img && <img src={img} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />}
        <span className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/25 to-transparent" aria-hidden="true" />
        {p && <span className="absolute left-3 top-3 rounded-lg bg-card px-2 py-0.5 text-[11px] font-semibold text-forest">{p}</span>}
        <span className="relative p-3">
          <span className="block font-display text-[17px] leading-tight text-background">{read(skill.name)}</span>
          {skill.description && <span className="mt-1 line-clamp-2 text-[12px] leading-snug text-background/90">{read(skill.description)}</span>}
          <span className="mt-1 block text-[12px] font-semibold text-background/80">{t('skillsPanel.minutes', { count: skill.duration_minutes, defaultValue: '{{count}} min' })}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-8">
      {suggestion && (
        <button
          type="button"
          onClick={() => open(suggestion)}
          className="on-photo tap relative flex h-[220px] w-full flex-col justify-end overflow-hidden rounded-3xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {imageFor(suggestion.category, 0) && <img src={imageFor(suggestion.category, 0)} alt="" width={800} height={400} className="absolute inset-0 h-full w-full object-cover" />}
          <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-transparent" aria-hidden="true" />
          <span className="relative flex items-end justify-between gap-3 p-5">
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-background/85">{t('skillsPanel.practiseToday', 'Practise today')}</span>
              <span className="block font-display text-[24px] leading-tight text-background">{suggestion.name}</span>
              {suggestion.description && <span className="mt-1 line-clamp-2 text-[13px] leading-snug text-background/90">{suggestion.description}</span>}
              <span className="block text-[13px] text-background/85">{t('skillsPanel.minutes', { count: suggestion.duration_minutes, defaultValue: '{{count}} min' })}</span>
            </span>
            <span className="shrink-0 rounded-2xl bg-card px-4 py-2.5 text-[14px] font-semibold text-forest">{t('skillsPanel.start', 'Start')}</span>
          </span>
        </button>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-2.5">
          {[0, 1, 2, 3].map((i) => <div key={i} className="h-[200px] animate-pulse rounded-2xl bg-muted" />)}
        </div>
      ) : (
        PRACTICE_GROUPS.map((group) => {
          const list = skills.filter((s) => group.categories.includes(s.category));
          if (list.length === 0) return null;
          return (
            <section key={group.id} aria-labelledby={`skills-${group.id}`}>
              <h3 id={`skills-${group.id}`} className="font-display text-[22px] leading-tight text-foreground">{say(group.label)}</h3>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {list.map((skill, i) => tile(skill, i))}
              </div>
            </section>
          );
        })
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

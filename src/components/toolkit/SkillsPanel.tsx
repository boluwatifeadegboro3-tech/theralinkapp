import { saveToolEntry } from '@/lib/toolEntry';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { useSay } from '@/i18n/plain';
import { PRACTICE_GROUP_BY_NAME, NEW_PRACTICE_GROUPS } from '@/config/practiceGroups';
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
import { ChevronRight } from 'lucide-react';
import { FocusTopicPicker } from '@/components/toolkit/FocusTopicPicker';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { topicsForFocus } from '@/config/focusTopics';
import { safeReturnRoute } from '@/lib/returnRoute';
import { canGoBackInApp } from '@/lib/navStack';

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
  relationships: ['/moments/after-argument', '/moments/thinking-about-them'],
  parenting: ['/moments/too-hard-on-yourself', '/moments/starting-again'],
  loneliness: ['/moments/lonely', '/moments/homesick'],
  trauma: ['/moments/faraway', '/moments/ground'],
  habits: ['/moments/restless', '/moments/control-everything'],
  bodyimage: ['/moments/ashamed', '/moments/not-enough'],
  changes: ['/moments/starting-again', '/moments/life-figured-out'],
  meaning: ['/moments/life-figured-out', '/moments/homesick'],
  'social-anxiety': ['/moments/dreading', '/moments/exam-nerves'],
  sleep: ['/moments/cant-sleep', '/moments/restless'],
  kindness: ['/moments/too-hard-on-yourself', '/moments/ashamed'],
  grief: ['/moments/tearful', '/moments/lonely'],
  anger: ['/moments/anger'],
  mood: ['/moments/low', '/moments/numb'],
  focus: ['/moments/feeling-stuck', '/moments/overthinking-exhaustion'],
  confidence: ['/moments/self-doubt', '/moments/not-enough'],
  worry: ['/moments/overthinking', '/moments/dreading'],
  pain: ['/moments/rest-guilt', '/moments/restless'],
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
  const { ids: focusIds, loading: focusLoading } = useFocusAreas();
  const returnTo = safeReturnRoute(params.get('returnTo'));
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pickedGroup, setPickedGroup] = useState<string | null>(() => params.get('group'));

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
    // Done, so tomorrow's "How did it go?" is no longer needed.
    const { error } = await supabase.from('user_tool_entries').update({ completed_at: new Date().toISOString() })
      .eq('user_id', user.id).eq('tool_type', 'practice_plan').is('completed_at', null).eq('entry_data->>skill_id', data.skillId);
    if (error) console.warn('practice plan not closed', error);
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

  /** Asks about it at nine the next morning. */
  const plan = async (skill: Skill): Promise<boolean> => {
    if (!user) return false;
    const at = new Date();
    at.setDate(at.getDate() + 1);
    at.setHours(9, 0, 0, 0);
    // Planned again: the newer plan replaces the older one, so we only ask once.
    const older = await supabase.from('user_tool_entries').update({ dismissed_at: new Date().toISOString() })
      .eq('user_id', user.id).eq('tool_type', 'practice_plan').is('completed_at', null).eq('entry_data->>skill_id', skill.id);
    if (older.error) { notifySaveFailed(); return false; }
    const { error } = await saveToolEntry({ userId: user.id, toolType: 'practice_plan', inProgress: true, followUpAt: at, entryData: { title: read(skill.name), skill_id: skill.id } });
    if (error) notifySaveFailed();
    return !error;
  };

  const open = (skill: Skill) => {
    setSelectedSkill(skill);
    setIsModalOpen(true);
  };
  // One skill to start with: something already begun, otherwise the first not yet tried.
  const suggestion = skills.find((s) => { const n = getSkillPracticeCount(s.id); return n > 0 && n < LEARNED_AT; })
    ?? skills.find((s) => getSkillPracticeCount(s.id) === 0) ?? null;

  // Newer practices belong to their own group by name; the rest by category.
  const groupOf = (skill: Skill) => PRACTICE_GROUP_BY_NAME[skill.name] ?? PRACTICE_GROUPS.find((g) => g.categories.includes(skill.category))?.id;
  const groups = [...PRACTICE_GROUPS, ...NEW_PRACTICE_GROUPS].filter((g) => skills.some((s) => groupOf(s) === g.id));
  const suggestedGroup = suggestion ? groupOf(suggestion) : undefined;
  const focusTopics = topicsForFocus(focusIds, 'practices', groups.map((g) => g.id));
  const picked = groups.find((g) => g.id === pickedGroup) ?? groups.find((g) => g.id === focusTopics[0]) ?? groups.find((g) => g.id === suggestedGroup) ?? groups[0];
  const list = picked ? skills.filter((s) => groupOf(s) === picked.id) : [];

  const dots = (id: string) => {
    const n = Math.min(getSkillPracticeCount(id), LEARNED_AT);
    if (!n) return null;
    return (
      <span className="mt-1.5 flex items-center gap-1" aria-label={n >= LEARNED_AT ? t('skillsPanel.learned', 'Learned') : t('skillsPanel.practisedSome', 'Practised before')}>
        {Array.from({ length: LEARNED_AT }, (_, i) => <span key={i} className={`h-1.5 w-4 rounded-full ${i < n ? 'bg-forest' : 'bg-border'}`} aria-hidden="true" />)}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {isLoading || focusLoading ? (
        <div className="space-y-3" aria-hidden="true">
          <div className="h-[100px] animate-pulse rounded-2xl bg-muted" />
          <div className="h-[280px] animate-pulse rounded-[24px] bg-muted" />
        </div>
      ) : (
        <>
          <FocusTopicPicker
            label={t('skillsPanel.pickTopic', 'Pick a topic')}
            items={groups.map((g) => ({ id: g.id, label: say(g.label), image: imageFor('categories' in g ? g.categories[0] : g.id, 0) ?? '' }))}
            focusTopics={focusTopics}
            selected={picked?.id ?? ''}
            onSelect={setPickedGroup}
          />
          {picked && (
            <section aria-labelledby="picked-practice" className="overflow-hidden rounded-[24px] border border-card-border bg-card">
              <div className="px-5 pb-4 pt-5">
                <h3 id="picked-practice" className="font-display text-[21px] leading-tight text-foreground">{say(picked.label)}</h3>
                <p className="mt-1 text-[14px] leading-snug text-muted-foreground">{t('skillsPanel.groupLead', 'Short practices to repeat. They get easier each time.')}</p>
              </div>
              <ul>
                {list.map((skill) => (
                  <li key={skill.id} className="border-t border-border/50">
                    <button type="button" onClick={() => open(skill)} className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold leading-snug text-foreground">{read(skill.name)}</span>
                        {skill.description && <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{read(skill.description)}</span>}
                        {dots(skill.id)}
                      </span>
                      <span className="shrink-0 text-[12px] text-muted-foreground">{t('skillsPanel.minutes', { count: skill.duration_minutes, defaultValue: '{{count}} min' })}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <SkillPracticeModal
        skill={selectedSkill}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedSkill(null);
          // Opened from another screen: closing goes back there.
          if (returnTo) {
            if (canGoBackInApp()) navigate(-1);
            else navigate(returnTo, { replace: true });
          }
        }}
        onComplete={handleComplete}
        onPlan={plan}
        image={selectedSkill ? imageFor(PRACTICE_GROUP_BY_NAME[selectedSkill.name] ?? selectedSkill.category, 0) ?? undefined : undefined}
      />
      <AchievementUnlockModal achievement={newlyUnlocked} onClose={dismissNewlyUnlocked} />
    </div>
  );
}

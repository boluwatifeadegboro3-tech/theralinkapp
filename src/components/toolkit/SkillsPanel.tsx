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
import { FocusTopicPicker } from '@/components/toolkit/FocusTopicPicker';
import { TopicPage } from '@/components/toolkit/TopicPage';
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
export function SkillsPanel({ initialSearch = '', openSkillId = null, onOpened, onActiveChange }: { initialSearch?: string; openSkillId?: string | null; onOpened?: () => void; /** A topic is open, so the page around it steps aside. */ onActiveChange?: (active: boolean) => void } = {}) {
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
  const [allTopics, setAllTopics] = useState(false);
  const [wholeTopic, setWholeTopic] = useState<string | null>(null);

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
  // Newer practices belong to their own group by name; the rest by category.
  const groupOf = (skill: Skill) => PRACTICE_GROUP_BY_NAME[skill.name] ?? PRACTICE_GROUPS.find((g) => g.categories.includes(skill.category))?.id;
  const groups = [...PRACTICE_GROUPS, ...NEW_PRACTICE_GROUPS].filter((g) => skills.some((s) => groupOf(s) === g.id));
  const focusTopics = topicsForFocus(focusIds, 'practices', groups.map((g) => g.id));
  const picked = groups.find((g) => g.id === pickedGroup);
  const list = picked ? skills.filter((s) => groupOf(s) === picked.id) : [];

  const groupImage = (g: (typeof groups)[number]) => imageFor('categories' in g ? g.categories[0] : g.id, 0) ?? '';
  const topicOpen = Boolean(picked);
  useEffect(() => {
    onActiveChange?.(topicOpen);
    if (topicOpen) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [topicOpen, onActiveChange]);
  useEffect(() => () => onActiveChange?.(false), [onActiveChange]);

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
          <div className="h-[190px] animate-pulse rounded-2xl bg-muted" />
        </div>
      ) : picked ? (
        <TopicPage
          image={groupImage(picked)}
          title={say(picked.label)}
          subtitle={t('skillsPanel.groupLead', 'Short practices to repeat. They get easier each time.')}
          backLabel={t('tools:allToolsHub.back')}
          onBack={() => setPickedGroup(null)}
          rows={list.map((skill) => ({ id: skill.id, title: read(skill.name), time: t('skillsPanel.minutes', { count: skill.duration_minutes, defaultValue: '{{count}} min' }), mark: dots(skill.id) }))}
          showAll={wholeTopic === picked.id}
          onShowAll={() => setWholeTopic(picked.id)}
          onOpen={(id) => { const skill = list.find((x) => x.id === id); if (skill) open(skill); }}
        />
      ) : (
        <FocusTopicPicker
          items={groups.map((g) => ({ id: g.id, label: say(g.label), image: groupImage(g) }))}
          focusTopics={focusTopics}
          showAll={allTopics}
          onShowAll={setAllTopics}
          onSelect={setPickedGroup}
        />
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

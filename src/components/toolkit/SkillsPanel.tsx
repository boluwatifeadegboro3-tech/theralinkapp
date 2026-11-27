import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SkillCard, SkillPracticeModal, SkillStreakBadge } from '@/components/skills';
import { useSkillPractice, type Skill } from '@/hooks/useSkillPractice';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';
import type { TFunction } from 'i18next';
import { SKILL_CATEGORY_HINT } from '@/lib/toolkitGuidance';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { finishFocusStep } from '@/lib/focusActionPlan';

const CATEGORIES = ['all', 'breathing', 'grounding', 'cognitive', 'behavioral', 'emotional', 'social'] as const;

function categoryLabel(t: TFunction): Record<string, string> {
  return {
    all: t('skillsPanel.categories.all'),
    breathing: t('skillsPanel.categories.breathing'),
    grounding: t('skillsPanel.categories.grounding'),
    cognitive: t('skillsPanel.categories.cognitive'),
    behavioral: t('skillsPanel.categories.behavioral'),
    emotional: t('skillsPanel.categories.emotional'),
    social: t('skillsPanel.categories.social'),
  };
}

/**
 * The "practise again" half of the Toolkit: repeatable skills you build up
 * over time, as opposed to the one-off tools you open in a hard moment.
 */
export function SkillsPanel({ initialSearch = '', openSkillId = null, onOpened }: { initialSearch?: string; openSkillId?: string | null; onOpened?: () => void } = {}) {
  const { t, i18n } = useTranslation('skills');
  const { user } = useAuth();
  const { skills, streak, isLoading, logPractice, getSkillPracticeCount, getSkillConfidence } = useSkillPractice();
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
  const [category, setCategory] = useState<string>('all');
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
    return matchesSearch && (category === 'all' || skill.category === category);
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

  return (
    <div>
      <div className="mb-4 flex justify-end empty:hidden">
        <SkillStreakBadge streak={streak} />
      </div>

      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t('skillsPanel.searchPlaceholder')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
          aria-label={t('skillsPanel.searchAriaLabel')}
        />
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => (
          <Button
            key={item}
            size="sm"
            variant={category === item ? 'default' : 'outline'}
            onClick={() => setCategory(item)}
          >
            {categoryLabel(t)[item]}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />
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
        <div className="space-y-8">
          {CATEGORIES.filter((c) => c !== 'all').map((cat) => {
            const group = filtered.filter((skill) => skill.category === cat);
            if (group.length === 0) return null;
            return (
              <section key={cat} aria-labelledby={`skills-${cat}`}>
                <div className="mb-3 border-b border-border/60 pb-2">
                  <h3 id={`skills-${cat}`} className="text-base font-semibold text-foreground">{categoryLabel(t)[cat]} <span className="ml-1 text-xs font-normal tabular-nums text-muted-foreground">{group.length}</span></h3>
                  {(i18n.language ?? 'en').startsWith('en') && SKILL_CATEGORY_HINT[cat] && <p className="mt-0.5 text-sm text-muted-foreground">{SKILL_CATEGORY_HINT[cat]}.</p>}
                </div>
                <div className="grid gap-4">
                  {group.map((skill) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    practiceCount={getSkillPracticeCount(skill.id)}
                    confidence={getSkillConfidence(skill.id)}
                    onPractice={(item) => {
                      setSelectedSkill(item);
                      setIsModalOpen(true);
                    }}
                  />
                  ))}
                </div>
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

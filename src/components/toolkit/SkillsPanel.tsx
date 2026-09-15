import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SkillCard, SkillPracticeModal, SkillStreakBadge } from '@/components/skills';
import { useSkillPractice, type Skill } from '@/hooks/useSkillPractice';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';

const CATEGORIES = ['all', 'breathing', 'grounding', 'cognitive', 'behavioral', 'emotional', 'social'] as const;

const CATEGORY_LABEL: Record<string, string> = {
  all: 'All',
  breathing: 'Breathing',
  grounding: 'Grounding',
  cognitive: 'Thinking',
  behavioral: 'Doing',
  emotional: 'Emotions',
  social: 'People',
};

/**
 * The "practise again" half of the Toolkit: repeatable skills you build up
 * over time, as opposed to the one-off tools you open in a hard moment.
 */
export function SkillsPanel({ initialSearch = '', openSkillId = null, onOpened }: { initialSearch?: string; openSkillId?: string | null; onOpened?: () => void } = {}) {
  const { user } = useAuth();
  const { skills, streak, isLoading, logPractice, getSkillPracticeCount, getSkillConfidence } = useSkillPractice();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();
  const [search, setSearch] = useState(initialSearch);

  useEffect(() => {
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
    const { data: practiceLogs } = await supabase.from('skill_practice_log').select('skill_id').eq('user_id', user.id);
    await checkAndUnlockAchievements({
      skillCount: new Set(practiceLogs?.map((p) => p.skill_id) || []).size,
      skillPractice: practiceLogs?.length || 0,
    });
  };

  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-3">
        <p className="max-w-lg text-sm leading-6 text-muted-foreground">
          Skills you practise more than once. Each one gets easier the more you return to it, and your practice is saved
          to your history.
        </p>
        <SkillStreakBadge streak={streak} />
      </div>

      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search skills"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="pl-9"
          aria-label="Search skills"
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
            {CATEGORY_LABEL[item]}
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
          <p className="text-muted-foreground">No skill matches that yet.</p>
          {search && (
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => setSearch('')}>
              Clear search
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((skill) => (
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

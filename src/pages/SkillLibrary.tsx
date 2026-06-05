import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Filter, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SkillCard, SkillPracticeModal, SkillStreakBadge } from '@/components/skills';
import { useSkillPractice, Skill } from '@/hooks/useSkillPractice';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { supabase } from '@/integrations/supabase/client';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';
import { useTranslation } from 'react-i18next';
import { LensToggle, useLensToggle } from '@/components/common/LensToggle';
import { NextStepFooter } from '@/components/layout/NextStepFooter';

// Skill category → focus-area groups it best supports
const SKILL_CATEGORY_TO_GROUPS: Record<string, string[]> = {
  breathing: ['daily_life_and_self', 'trauma_and_past'],
  grounding: ['trauma_and_past', 'daily_life_and_self', 'big_life_moments'],
  cognitive: ['identity_and_meaning', 'daily_life_and_self', 'work_and_money'],
  behavioral: ['work_and_money', 'daily_life_and_self'],
  emotional: ['loss_and_change', 'relationships', 'hidden_struggles', 'identity_and_meaning'],
  social: ['relationships', 'hidden_struggles', 'parenthood'],
};

const CATEGORIES = ['all', 'breathing', 'grounding', 'cognitive', 'behavioral', 'emotional', 'social'] as const;

export default function SkillLibrary() {
  usePageMeta(PAGE_META.skillLibrary);
  const { t } = useTranslation(['skills', 'common']);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const {
    skills,
    streak,
    isLoading,
    logPractice,
    getSkillPracticeCount,
    getSkillConfidence
  } = useSkillPractice();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { isFocused, lens } = useLensToggle();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">{t('common:actions.loading')}</div>
      </div>
    );
  }

  if (!user) return null;

  const filteredSkills = skills.filter(skill => {
    const matchesSearch = search === '' || 
      skill.name.toLowerCase().includes(search.toLowerCase()) ||
      skill.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || skill.category === category;
    return matchesSearch && matchesCategory;
  });

  // When focused, pin skills whose category supports any active lens group.
  const orderedSkills = (() => {
    if (!isFocused || lens.activeGroups.length === 0) return filteredSkills;
    const groupSet = new Set<string>(lens.activeGroups);
    return [...filteredSkills]
      .map((s, idx) => {
        const supports = SKILL_CATEGORY_TO_GROUPS[s.category] ?? [];
        const score = supports.some((g) => groupSet.has(g)) ? 1 : 0;
        return { s, idx, score };
      })
      .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
      .map((x) => x.s);
  })();

  const handlePractice = (skill: Skill) => {
    setSelectedSkill(skill);
    setIsModalOpen(true);
  };

  const handleComplete = async (data: {
    skillId: string;
    durationSeconds: number;
    notes?: string;
    confidenceRating?: number;
  }) => {
    await logPractice(data);

    // Check achievements for skill practice
    if (user) {
      const { data: practiceLogs } = await supabase
        .from('skill_practice_log')
        .select('skill_id')
        .eq('user_id', user.id);

      const uniqueSkills = new Set(practiceLogs?.map(p => p.skill_id) || []);
      const totalPractices = practiceLogs?.length || 0;

      await checkAndUnlockAchievements({
        skillCount: uniqueSkills.size,
        skillPractice: totalPractices,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('skills:header.backToDashboard')}
              </Link>
            </Button>
          </div>
          <SkillStreakBadge streak={streak} />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 pb-24 md:pb-8">
        {/* Title */}
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold mb-1">{t('skills:header.title')}</h1>
            <p className="text-muted-foreground text-base">
              {t('skills:description', { count: skills.length })}
            </p>
          </div>
          <LensToggle className="shrink-0 mt-1" />
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t('skills:search.placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Category tabs */}
        <Tabs value={category} onValueChange={setCategory} className="mb-6">
          <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
            {CATEGORIES.map((cat) => (
              <TabsTrigger key={cat} value={cat} className="capitalize text-xs">
                {t(`skills:categories.${cat}`)}
              </TabsTrigger>
            ))}
          </TabsList>
          <p className="text-xs text-muted-foreground mt-2">
            {t('skills:categories.description')}
          </p>
        </Tabs>

        {/* Skills grid */}
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div 
                key={i} 
                className="h-40 rounded-xl bg-muted animate-pulse" 
              />
            ))}
          </div>
        ) : filteredSkills.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t('skills:search.noResults')}</p>
            {search && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSearch('')}
                className="mt-2"
              >
                {t('skills:search.clearSearch')}
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {orderedSkills.map((skill) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                practiceCount={getSkillPracticeCount(skill.id)}
                confidence={getSkillConfidence(skill.id)}
                onPractice={handlePractice}
              />
            ))}
          </div>
        )}
        <NextStepFooter currentPage="skill" prefer={['check-in', 'journal', 'companion', 'circle']} />
      </main>

      <SkillPracticeModal
        skill={selectedSkill}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedSkill(null);
        }}
        onComplete={handleComplete}
      />

      {/* Achievement Unlock Modal */}
      <AchievementUnlockModal
        achievement={newlyUnlocked}
        onClose={dismissNewlyUnlocked}
      />
    </div>
  );
}
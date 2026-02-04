import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Sparkles, ChevronRight, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FeatureInfo } from '@/components/ui/feature-info';
import { SkillPracticeModal } from './SkillPracticeModal';
import { useSkillPractice, Skill } from '@/hooks/useSkillPractice';
import { Link } from 'react-router-dom';

export function DailySkillSuggestion() {
  const { t } = useTranslation('dashboard');
  const { 
    getSuggestedSkill, 
    streak, 
    logPractice,
    isLoggingPractice 
  } = useSkillPractice();
  
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const suggestedSkill = getSuggestedSkill();

  const handlePractice = () => {
    if (suggestedSkill) {
      setSelectedSkill(suggestedSkill);
      setIsModalOpen(true);
    }
  };

  const handleComplete = (data: {
    skillId: string;
    durationSeconds: number;
    notes?: string;
    confidenceRating?: number;
  }) => {
    logPractice(data);
  };

  if (!suggestedSkill) return null;

  return (
    <>
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-primary">Today's Practice</span>
                <FeatureInfo info={t('featureInfo.skillPractice')} />
                {streak && streak.current_streak > 0 && (
                  <span className="flex items-center gap-1 text-xs text-orange-500 font-medium">
                    <Flame className="w-3 h-3" />
                    {streak.current_streak} day streak
                  </span>
                )}
              </div>
              
              <h3 className="font-semibold mb-1">{suggestedSkill.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {suggestedSkill.description}
              </p>
              
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  onClick={handlePractice}
                  disabled={isLoggingPractice}
                >
                  Practice Now
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  asChild
                  className="text-muted-foreground"
                >
                  <Link to="/skill-library">
                    Browse All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {suggestedSkill.duration_minutes}
              </div>
              <div className="text-xs text-muted-foreground">min</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <SkillPracticeModal
        skill={selectedSkill}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedSkill(null);
        }}
        onComplete={handleComplete}
      />
    </>
  );
}

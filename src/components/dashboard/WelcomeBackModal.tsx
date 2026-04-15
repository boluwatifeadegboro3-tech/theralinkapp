import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Heart, Wind, BookOpen } from 'lucide-react';

interface WelcomeBackModalProps {
  lastCheckInDaysAgo: number | null;
  todayCheckedIn: boolean;
}

export function WelcomeBackModal({ lastCheckInDaysAgo, todayCheckedIn }: WelcomeBackModalProps) {
  const { t } = useTranslation('dashboard');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function getWelcomeMessage(days: number) {
    if (days <= 3) return { title: t('welcomeBack.titleShort'), body: t('welcomeBack.bodyShort') };
    if (days <= 7) return { title: t('welcomeBack.titleMedium'), body: t('welcomeBack.bodyMedium') };
    return { title: t('welcomeBack.titleLong'), body: t('welcomeBack.bodyLong') };
  }

  useEffect(() => {
    if (todayCheckedIn || !lastCheckInDaysAgo || lastCheckInDaysAgo < 2) return;
    const key = 'welcome_back_dismissed';
    if (sessionStorage.getItem(key)) return;
    const tourDone = Number(localStorage.getItem('theralink_tour_show_count') || '0') >= 3;
    const welcomeDismissed = localStorage.getItem('theralink_welcome_dismissed') === 'true';
    if (!tourDone && !welcomeDismissed) return;
    const timer = setTimeout(() => setOpen(true), 800);
    return () => clearTimeout(timer);
  }, [lastCheckInDaysAgo, todayCheckedIn]);

  const dismiss = () => { sessionStorage.setItem('welcome_back_dismissed', 'true'); setOpen(false); };

  if (!lastCheckInDaysAgo || lastCheckInDaysAgo < 2) return null;

  const { title, body } = getWelcomeMessage(lastCheckInDaysAgo);

  const actions = [
    { label: t('welcomeBack.quickCheckIn'), icon: Heart, onClick: () => { dismiss(); navigate('/check-in'); } },
    { label: t('welcomeBack.breathingExercise'), icon: Wind, onClick: () => { dismiss(); navigate('/emergency-calm'); } },
    { label: t('welcomeBack.continueTrack'), icon: BookOpen, onClick: () => { dismiss(); navigate('/tracks'); } },
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) dismiss(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription className="text-base pt-1">{body}</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          <Trans
            ns="dashboard"
            i18nKey="welcomeBack.daysSince"
            values={{ days: lastCheckInDaysAgo }}
            components={{ 1: <strong /> }}
          />
        </p>
        <div className="grid gap-2 pt-2">
          {actions.map(({ label, icon: Icon, onClick }) => (
            <Button key={label} variant="outline" className="justify-start gap-3 h-12 min-h-[48px] active:scale-[0.98] transition-transform" onClick={onClick}>
              <Icon className="h-5 w-5 text-primary" />
              {label}
            </Button>
          ))}
        </div>
        <Button variant="ghost" size="sm" className="mt-1 text-muted-foreground" onClick={dismiss}>
          {t('welcomeBack.maybeLater')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

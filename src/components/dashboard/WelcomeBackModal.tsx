import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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

function getWelcomeMessage(days: number) {
  if (days <= 3) return { title: "Welcome back! 👋", body: "We're glad you're here. Pick up right where you left off." };
  if (days <= 7) return { title: "It's good to see you 💚", body: "Life gets busy — no judgment. A small step today can make a difference." };
  return { title: "We missed you 🌱", body: "Taking the first step back is the hardest part — and you just did it. Let's ease in gently." };
}

export function WelcomeBackModal({ lastCheckInDaysAgo, todayCheckedIn }: WelcomeBackModalProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (todayCheckedIn || !lastCheckInDaysAgo || lastCheckInDaysAgo < 2) return;

    const key = 'welcome_back_dismissed';
    if (sessionStorage.getItem(key)) return;

    // Don't show if the onboarding tour / getting-started checklist is still active
    const tourDone = Number(localStorage.getItem('theralink_tour_show_count') || '0') >= 3;
    const welcomeDismissed = localStorage.getItem('theralink_welcome_dismissed') === 'true';
    if (!tourDone && !welcomeDismissed) return;

    // Small delay so the dashboard has time to render first
    const timer = setTimeout(() => setOpen(true), 800);
    return () => clearTimeout(timer);
  }, [lastCheckInDaysAgo, todayCheckedIn]);

  const dismiss = () => {
    sessionStorage.setItem('welcome_back_dismissed', 'true');
    setOpen(false);
  };

  if (!lastCheckInDaysAgo || lastCheckInDaysAgo < 2) return null;

  const { title, body } = getWelcomeMessage(lastCheckInDaysAgo);

  const actions = [
    { label: 'Quick check-in', icon: Heart, onClick: () => { dismiss(); navigate('/check-in'); } },
    { label: 'Breathing exercise', icon: Wind, onClick: () => { dismiss(); navigate('/emergency-calm'); } },
    { label: 'Continue a track', icon: BookOpen, onClick: () => { dismiss(); navigate('/tracks'); } },
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) dismiss(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription className="text-base pt-1">{body}</DialogDescription>
        </DialogHeader>

        <p className="text-sm text-muted-foreground">
          It's been <span className="font-medium text-foreground">{lastCheckInDaysAgo} days</span> since your last check-in. What feels right today?
        </p>

        <div className="grid gap-2 pt-2">
          {actions.map(({ label, icon: Icon, onClick }) => (
            <Button
              key={label}
              variant="outline"
              className="justify-start gap-3 h-12 min-h-[48px] active:scale-[0.98] transition-transform"
              onClick={onClick}
            >
              <Icon className="h-5 w-5 text-primary" />
              {label}
            </Button>
          ))}
        </div>

        <Button variant="ghost" size="sm" className="mt-1 text-muted-foreground" onClick={dismiss}>
          Maybe later
        </Button>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, X, Sparkles, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

const CHECKLIST_DISMISSED_KEY = 'theralink_checklist_dismissed';

interface ChecklistItem {
  id: string;
  label: string;
  route: string;
}

const ITEMS: ChecklistItem[] = [
  { id: 'checkin', label: 'Do your first check-in', route: '/check-in' },
  { id: 'ai_chat', label: 'Try talking to Thera', route: '/support-chat' },
  { id: 'skills', label: 'Explore a grounding skill', route: '/skill-library' },
  { id: 'profile', label: 'Complete your profile', route: '/profile' },
  { id: 'circle', label: 'Browse circles', route: '/circles' },
  { id: 'therapist', label: 'Find a therapist', route: '/therapists' },
  { id: 'tracks', label: 'Explore tracks', route: '/tracks' },
  { id: 'journal', label: 'Write in journal', route: '/journal' },
];

export function GettingStartedChecklist() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [hasBeenShown, setHasBeenShown] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(CHECKLIST_DISMISSED_KEY) === 'true') {
      setDismissed(true);
    }
  }, []);

  // Auto-slide in after 3s on first visit
  useEffect(() => {
    if (dismissed) return;
    const t = setTimeout(() => {
      setOpen(true);
      setHasBeenShown(true);
    }, 3000);
    return () => clearTimeout(t);
  }, [dismissed]);

  const isNewUser = useMemo(() => {
    if (!profile?.created_at) return false;
    const created = new Date(profile.created_at);
    const daysSince = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24);
    return daysSince < 14;
  }, [profile?.created_at]);

  const { data: completedItems = new Set<string>() } = useQuery({
    queryKey: ['getting-started-checklist', user?.id],
    enabled: !!user?.id && isNewUser && !dismissed,
    queryFn: async () => {
      const completed = new Set<string>();

      const { count: checkinCount } = await supabase
        .from('check_ins').select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id).limit(1);
      if (checkinCount && checkinCount > 0) completed.add('checkin');

      const { count: chatCount } = await supabase
        .from('chat_conversations').select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id).limit(1);
      if (chatCount && chatCount > 0) completed.add('ai_chat');

      const { count: skillCount } = await supabase
        .from('skill_practice_log' as any).select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id).limit(1);
      if (skillCount && skillCount > 0) completed.add('skills');

      if (profile?.nickname && profile?.onboarding_goals?.length) completed.add('profile');

      const { count: circleCount } = await supabase
        .from('circle_members').select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id).limit(1);
      if (circleCount && circleCount > 0) completed.add('circle');

      return completed;
    },
    staleTime: 60_000,
  });

  const completedCount = completedItems.size;
  const allDone = completedCount === ITEMS.length;
  const progress = (completedCount / ITEMS.length) * 100;

  useEffect(() => {
    if (allDone && !dismissed) {
      const t = setTimeout(() => handleDismiss(), 4000);
      return () => clearTimeout(t);
    }
  }, [allDone, dismissed]);

  const handleDismiss = () => {
    setOpen(false);
    setTimeout(() => {
      localStorage.setItem(CHECKLIST_DISMISSED_KEY, 'true');
      setDismissed(true);
    }, 300);
  };

  if (dismissed || !isNewUser || !user) return null;

  return (
    <>
      {/* Floating tab when collapsed */}
      <AnimatePresence>
        {!open && hasBeenShown && (
          <motion.button
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-24 md:bottom-8 right-4 z-50 flex items-center gap-2 bg-primary text-primary-foreground px-3 py-2 rounded-full shadow-lg text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Get Started
            <span className="bg-primary-foreground/20 px-1.5 py-0.5 rounded-full text-[10px]">
              {completedCount}/{ITEMS.length}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Slide-up drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop (mobile) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/20 md:hidden"
              onClick={() => setOpen(false)}
            />

            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 md:bottom-6 md:left-auto md:right-4 md:w-80 z-50 bg-card border border-border rounded-t-2xl md:rounded-xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Get Started</span>
                  <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                    {completedCount}/{ITEMS.length}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleDismiss}
                    className="text-muted-foreground hover:text-foreground p-1 rounded"
                    title="Dismiss forever"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setOpen(false)}
                    className="text-muted-foreground hover:text-foreground p-1 rounded"
                    title="Minimise"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="px-4 pb-2">
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  />
                </div>
              </div>

              {/* Items */}
              <div className="px-3 pb-4 space-y-0.5 max-h-64 overflow-y-auto">
                {ITEMS.map((item) => {
                  const done = completedItems.has(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => { if (!done) { setOpen(false); navigate(item.route); } }}
                      disabled={done}
                      className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left transition-colors ${
                        done ? 'opacity-50 cursor-default' : 'hover:bg-muted/60 cursor-pointer'
                      }`}
                    >
                      {done
                        ? <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                        : <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                      }
                      <span className={`text-sm ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {allDone && (
                <div className="px-4 pb-4">
                  <div className="bg-primary/10 text-primary text-xs text-center p-2 rounded-lg font-medium">
                    🎉 You're all set! Great start.
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

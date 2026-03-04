import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, ChevronDown, ChevronUp, X, Sparkles } from 'lucide-react';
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
  const [collapsed, setCollapsed] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Check if dismissed
  useEffect(() => {
    if (localStorage.getItem(CHECKLIST_DISMISSED_KEY) === 'true') {
      setDismissed(true);
    }
  }, []);

  // Check account age — only show for accounts < 14 days old
  const isNewUser = useMemo(() => {
    if (!profile?.created_at) return false;
    const created = new Date(profile.created_at);
    const daysSince = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24);
    return daysSince < 14;
  }, [profile?.created_at]);

  // Fetch completed status for each item
  const { data: completedItems = new Set<string>() } = useQuery({
    queryKey: ['getting-started-checklist', user?.id],
    enabled: !!user?.id && isNewUser && !dismissed,
    queryFn: async () => {
      const completed = new Set<string>();

      // Check if user has any check-ins
      const { count: checkinCount } = await supabase
        .from('check_ins')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .limit(1);
      if (checkinCount && checkinCount > 0) completed.add('checkin');

      // Check if user has any AI chat conversations
      const { count: chatCount } = await supabase
        .from('chat_conversations')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .limit(1);
      if (chatCount && chatCount > 0) completed.add('ai_chat');

      // Check if user has any skill practice
      const { count: skillCount } = await supabase
        .from('skill_practice_log' as any)
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .limit(1);
      if (skillCount && skillCount > 0) completed.add('skills');

      // Check profile completeness (has nickname and at least one goal)
      if (profile?.nickname && profile?.onboarding_goals?.length) {
        completed.add('profile');
      }

      // Check if user joined any circle
      const { count: circleCount } = await supabase
        .from('circle_members')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .limit(1);
      if (circleCount && circleCount > 0) completed.add('circle');

      return completed;
    },
    staleTime: 60_000,
  });

  const completedCount = completedItems.size;
  const allDone = completedCount === ITEMS.length;

  // Auto-dismiss if all done
  useEffect(() => {
    if (allDone && !dismissed) {
      const t = setTimeout(() => handleDismiss(), 3000);
      return () => clearTimeout(t);
    }
  }, [allDone, dismissed]);

  const handleDismiss = () => {
    localStorage.setItem(CHECKLIST_DISMISSED_KEY, 'true');
    setDismissed(true);
  };

  if (dismissed || !isNewUser || !user) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-20 md:bottom-6 left-4 z-50 w-72 bg-card border border-border rounded-xl shadow-xl overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">
            Get Started
          </span>
          <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
            {completedCount}/{ITEMS.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); handleDismiss(); }}
            className="text-muted-foreground hover:text-foreground p-0.5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          {collapsed ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </div>
      </button>

      {/* Progress bar */}
      <div className="px-3 pb-1">
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(completedCount / ITEMS.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-1 space-y-1">
              {ITEMS.map((item) => {
                const done = completedItems.has(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => !done && navigate(item.route)}
                    className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-left transition-colors ${
                      done
                        ? 'opacity-60'
                        : 'hover:bg-muted/50 cursor-pointer'
                    }`}
                    disabled={done}
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span className={`text-sm ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {allDone && (
              <div className="px-3 pb-3">
                <div className="bg-primary/10 text-primary text-xs text-center p-2 rounded-lg font-medium">
                  🎉 You're all set! Great start.
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

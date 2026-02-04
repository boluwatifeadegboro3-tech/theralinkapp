import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface CheckIn {
  mood_int: number;
  stress_int: number;
  created_at: string;
}

interface Conversation {
  updated_at: string;
}

export function usePersonalizedGreeting() {
  const { t } = useTranslation('support');
  const { user, profile } = useAuth();
  
  // Fetch recent check-ins
  const { data: recentCheckIns } = useQuery({
    queryKey: ['recent-checkins-greeting', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from('check_ins')
        .select('mood_int, stress_int, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(7);
      return (data || []) as CheckIn[];
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch last conversation
  const { data: lastConversation } = useQuery({
    queryKey: ['last-conversation-greeting', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase
        .from('chat_conversations')
        .select('updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return data as Conversation | null;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const greeting = useMemo(() => {
    const name = profile?.nickname || '';
    const hour = new Date().getHours();
    const isEvening = hour >= 18;
    const isMorning = hour < 10;
    
    // Calculate mood trend
    const avgMood = recentCheckIns && recentCheckIns.length > 0
      ? recentCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / recentCheckIns.length
      : null;
    
    const avgStress = recentCheckIns && recentCheckIns.length > 0
      ? recentCheckIns.reduce((sum, c) => sum + c.stress_int, 0) / recentCheckIns.length
      : null;
    
    // Check today's check-in
    const today = new Date().toDateString();
    const todayCheckIn = recentCheckIns?.find(
      c => new Date(c.created_at).toDateString() === today
    );
    
    // Days since last chat
    const daysSinceChat = lastConversation
      ? Math.floor((Date.now() - new Date(lastConversation.updated_at).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    // Priority-based greeting selection
    
    // 1. Low mood today
    if (todayCheckIn && todayCheckIn.mood_int <= 3) {
      return t('chat.greetings.toughDay', {
        name,
        defaultValue: name 
          ? `Hey ${name}. I saw today's been tough. Want to talk about it?`
          : "Hey. I saw today's been tough. Want to talk about it?"
      });
    }
    
    // 2. Low mood trend
    if (avgMood !== null && avgMood < 4) {
      return t('chat.greetings.heavyLately', {
        name,
        defaultValue: name
          ? `Hey ${name}. I know things have felt heavy lately. I'm here for you.`
          : "Hey. I know things have felt heavy lately. I'm here for you."
      });
    }
    
    // 3. Haven't chatted in a while
    if (daysSinceChat !== null && daysSinceChat >= 3) {
      return t('chat.greetings.beenAWhile', {
        name,
        defaultValue: name
          ? `Hey ${name}. It's been a little while. How have you been holding up?`
          : "Hey. It's been a little while. How have you been holding up?"
      });
    }
    
    // 4. Evening + high stress
    if (isEvening && avgStress !== null && avgStress >= 6) {
      return t('chat.greetings.eveningStress', {
        name,
        defaultValue: name
          ? `Evening, ${name}. How are you winding down tonight?`
          : "Evening. How are you winding down tonight?"
      });
    }
    
    // 5. Morning greeting
    if (isMorning) {
      return t('chat.greetings.morning', {
        name,
        defaultValue: name
          ? `Good morning, ${name}. How are you starting your day?`
          : "Good morning. How are you starting your day?"
      });
    }
    
    // 6. Default
    return t('chat.welcomeTitle', {
      name,
      defaultValue: name
        ? `Hey ${name}. How can I help you today?`
        : "How can I help you today?"
    });
  }, [profile?.nickname, recentCheckIns, lastConversation, t]);

  return { greeting };
}

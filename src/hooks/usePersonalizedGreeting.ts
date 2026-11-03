import { useMemo, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface CheckIn {
  mood_int: number;
  stress_int: number;
  created_at: string;
  feeling_tags?: string[] | null;
}

interface Conversation {
  updated_at: string;
}

// Session cache for greeting to prevent flicker
let cachedGreeting: string | null = null;
let cacheUserId: string | null = null;

export function usePersonalizedGreeting() {
  const { t } = useTranslation('support');
  const { user, profile } = useAuth();
  const greetingRef = useRef<string | null>(null);
  
  // Fetch recent check ins with better error handling
  const { data: recentCheckIns, isLoading: checkInsLoading } = useQuery({
    queryKey: ['recent-checkins-greeting', user?.id],
    queryFn: async () => {
      if (!user) return [];
      try {
        const { data, error } = await supabase
          .from('check_ins')
          .select('mood_int, stress_int, created_at, feeling_tags')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(7);
        if (error) throw error;
        return (data || []) as CheckIn[];
      } catch (e) {
        console.error('Error fetching check ins for greeting:', e);
        return [];
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  // Fetch last conversation with better error handling
  const { data: lastConversation, isLoading: conversationLoading } = useQuery({
    queryKey: ['last-conversation-greeting', user?.id],
    queryFn: async () => {
      if (!user) return null;
      try {
        const { data, error } = await supabase
          .from('chat_conversations')
          .select('updated_at')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        return data as Conversation | null;
      } catch (e) {
        console.error('Error fetching conversation for greeting:', e);
        return null;
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const isLoading = checkInsLoading || conversationLoading;

  const greeting = useMemo(() => {
    // Return cached greeting if available for this user
    if (cachedGreeting && cacheUserId === user?.id) {
      return cachedGreeting;
    }

    const name = profile?.nickname || '';
    const hour = new Date().getHours();
    const isEvening = hour >= 18;
    const isMorning = hour < 10;
    const isNight = hour >= 22 || hour < 5;
    
    // Time-based fallback greeting (always available)
    const getTimeBasedGreeting = () => {
      if (isNight) {
        return t('chat.greetings.night', {
          name,
          defaultValue: name
            ? `Hey ${name}. Up late? I'm here if you need to talk.`
            : "Up late? I'm here if you need to talk."
        });
      }
      if (isMorning) {
        return t('chat.greetings.morning', {
          name,
          defaultValue: name
            ? `Good morning, ${name}. How are you starting your day?`
            : "Good morning. How are you starting your day?"
        });
      }
      if (isEvening) {
        return t('chat.greetings.evening', {
          name,
          defaultValue: name
            ? `Evening, ${name}. How are you feeling tonight?`
            : "Evening. How are you feeling tonight?"
        });
      }
      return t('chat.welcomeTitle', {
        name,
        defaultValue: name
          ? `Hey ${name}. How can I help you today?`
          : "How can I help you today?"
      });
    };

    // If still loading, use time-based greeting
    if (isLoading || !recentCheckIns) {
      const fallback = getTimeBasedGreeting();
      return fallback;
    }

    // Calculate mood trend
    const avgMood = recentCheckIns.length > 0
      ? recentCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / recentCheckIns.length
      : null;
    
    const avgStress = recentCheckIns.length > 0
      ? recentCheckIns.reduce((sum, c) => sum + c.stress_int, 0) / recentCheckIns.length
      : null;
    
    // Check today's check in
    const today = new Date().toDateString();
    const todayCheckIn = recentCheckIns.find(
      c => new Date(c.created_at).toDateString() === today
    );

    // Check for anxious feeling tags
    const hasAnxiousFeelings = recentCheckIns.some(c => 
      c.feeling_tags?.some(tag => 
        ['anxious', 'worried', 'stressed', 'overwhelmed', 'nervous'].includes(tag.toLowerCase())
      )
    );
    
    // Days since last chat. Reads wall-clock time to pick a greeting tier
    // ("been a while" at >=3 days); a millisecond of drift across a
    // concurrent double-render never changes which day-boundary bucket this
    // falls in.
    const daysSinceChat = lastConversation
      // eslint-disable-next-line react-hooks/purity -- see comment above
      ? Math.floor((Date.now() - new Date(lastConversation.updated_at).getTime()) / (1000 * 60 * 60 * 24))
      : null;

    // Check for streak
    const checkInDates = recentCheckIns.map(c => new Date(c.created_at).toDateString());
    const uniqueDays = new Set(checkInDates);
    const hasStreak = uniqueDays.size >= 3;

    let result: string;

    // Priority-based greeting selection
    
    // 1. Low mood today - highest priority
    if (todayCheckIn && todayCheckIn.mood_int <= 3) {
      result = t('chat.greetings.toughDay', {
        name,
        defaultValue: name 
          ? `Hey ${name}. I saw today's been tough. Want to talk about it?`
          : "Hey. I saw today's been tough. Want to talk about it?"
      });
    }
    // 2. High stress today
    else if (todayCheckIn && todayCheckIn.stress_int >= 8) {
      result = t('chat.greetings.highStress', {
        name,
        defaultValue: name
          ? `Hey ${name}. Seems like stress has been high today. I'm here.`
          : "Hey. Seems like stress has been high today. I'm here."
      });
    }
    // 3. Low mood trend over week
    else if (avgMood !== null && avgMood < 4) {
      result = t('chat.greetings.heavyLately', {
        name,
        defaultValue: name
          ? `Hey ${name}. I know things have felt heavy lately. I'm here for you.`
          : "Hey. I know things have felt heavy lately. I'm here for you."
      });
    }
    // 4. Anxious feelings detected
    else if (hasAnxiousFeelings && avgStress !== null && avgStress >= 6) {
      result = t('chat.greetings.anxious', {
        name,
        defaultValue: name
          ? `Hey ${name}. I noticed some anxious feelings lately. Let's talk through it.`
          : "Hey. I noticed some anxious feelings lately. Let's talk through it."
      });
    }
    // 5. Haven't chatted in a while
    else if (daysSinceChat !== null && daysSinceChat >= 3) {
      result = t('chat.greetings.beenAWhile', {
        name,
        defaultValue: name
          ? `Hey ${name}. It's been a little while. How have you been holding up?`
          : "Hey. It's been a little while. How have you been holding up?"
      });
    }
    // 6. Good mood - celebrate!
    else if (todayCheckIn && todayCheckIn.mood_int >= 7) {
      result = t('chat.greetings.goodMood', {
        name,
        defaultValue: name
          ? `Hey ${name}! You seem to be in a good place today. What's on your mind?`
          : "Hey! You seem to be in a good place today. What's on your mind?"
      });
    }
    // 7. Evening + high stress
    else if (isEvening && avgStress !== null && avgStress >= 6) {
      result = t('chat.greetings.eveningStress', {
        name,
        defaultValue: name
          ? `Evening, ${name}. How are you winding down tonight?`
          : "Evening. How are you winding down tonight?"
      });
    }
    // 8. Consistent check ins - acknowledge effort
    else if (hasStreak) {
      result = t('chat.greetings.consistent', {
        name,
        defaultValue: name
          ? `Hey ${name}. I've noticed you've been checking in regularly. That takes commitment.`
          : "Hey. I've noticed you've been checking in regularly. That takes commitment."
      });
    }
    // 9. Morning greeting
    else if (isMorning) {
      result = t('chat.greetings.morning', {
        name,
        defaultValue: name
          ? `Good morning, ${name}. How are you starting your day?`
          : "Good morning. How are you starting your day?"
      });
    }
    // 10. Default
    else {
      result = getTimeBasedGreeting();
    }

    // Cache the greeting for this session. Deliberately module-level, not a
    // ref: this must survive the component unmounting and remounting (e.g.
    // the user navigating away from and back to support chat), which a
    // per-instance useRef would not.
    // eslint-disable-next-line react-hooks/globals -- see comment above; idempotent given the same inputs, so a concurrent double-render writing this twice is harmless
    cachedGreeting = result;
    // eslint-disable-next-line react-hooks/globals -- see comment above
    cacheUserId = user?.id || null;

    return result;
  }, [profile?.nickname, recentCheckIns, lastConversation, t, isLoading, user?.id]);

  // Update ref for stable reference
  useEffect(() => {
    greetingRef.current = greeting;
  }, [greeting]);

  return { 
    greeting, 
    isLoading: isLoading && !cachedGreeting,
  };
}

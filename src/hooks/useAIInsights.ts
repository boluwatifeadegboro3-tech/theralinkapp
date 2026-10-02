import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface AIInsightData {
  title: string;
  description: string;
  actionUrl?: string;
  actionLabel?: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  icon?: string;
}

export interface AIInsight {
  id: string;
  insight_type: 'prediction' | 'intervention' | 'cohort' | 'warning' | 'celebration';
  insight_data: AIInsightData;
  confidence: number;
  acted_on: boolean;
  dismissed: boolean;
  created_at: string;
  expires_at: string | null;
}

interface UseAIInsightsReturn {
  insights: AIInsight[];
  isLoading: boolean;
  error: string | null;
  markActedOn: (insightId: string) => Promise<void>;
  dismiss: (insightId: string) => Promise<void>;
  refreshInsights: () => Promise<void>;
}

const COOLDOWN_HOURS = 12; // Only generate new insights every 12 hours
const cooldownKey = (userId: string) => `ai_insights_last_generated:${userId}`;

export function useAIInsights(): UseAIInsightsReturn {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch existing insights from database
  const fetchInsights = useCallback(async () => {
    if (!user) {
      setInsights([]);
      setIsLoading(false);
      return;
    }

    try {
      const now = new Date().toISOString();
      
      const { data, error: fetchError } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('user_id', user.id)
        .eq('dismissed', false)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('created_at', { ascending: false })
        .limit(10);

      if (fetchError) throw fetchError;

      // Transform and sort by priority
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      const sortedInsights = (data || [])
        .map(row => {
          const insightData = row.insight_data as unknown as AIInsightData;
          return {
            id: row.id,
            insight_type: row.insight_type as AIInsight['insight_type'],
            insight_data: insightData,
            confidence: row.confidence || 0.7,
            acted_on: row.acted_on || false,
            dismissed: row.dismissed || false,
            created_at: row.created_at,
            expires_at: row.expires_at,
          };
        })
        .sort((a, b) => {
          const priorityDiff = priorityOrder[a.insight_data.priority] - priorityOrder[b.insight_data.priority];
          if (priorityDiff !== 0) return priorityDiff;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

      setInsights(sortedInsights);
    } catch (err) {
      console.error('Error fetching insights:', err);
      setError('Failed to load insights');
    }
  }, [user]);

  // Generate new insights via edge function
  const generateInsights = useCallback(async () => {
    if (!user) return;

    // Check cooldown
    const lastGenerated = localStorage.getItem(cooldownKey(user.id));
    if (lastGenerated) {
      const hoursSinceGenerated = (Date.now() - parseInt(lastGenerated, 10)) / (1000 * 60 * 60);
      if (hoursSinceGenerated < COOLDOWN_HOURS) {
        return; // Still in cooldown
      }
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-ai-insights`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ language: i18n.language }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          return;
        }
        throw new Error('Failed to generate insights');
      }

      const result = await response.json();
      
      if (!result.skipped) {
        localStorage.setItem(cooldownKey(user.id), Date.now().toString());
        await fetchInsights(); // Refresh after generation
      }
    } catch (err) {
      console.error('Error generating insights:', err);
      // Don't set error state for generation failures - just use cached insights
    }
  }, [user, fetchInsights, i18n.language]);

  // Mark insight as acted on
  const markActedOn = useCallback(async (insightId: string) => {
    if (!user) return;

    try {
      const { error: updateError } = await supabase
        .from('ai_insights')
        .update({ acted_on: true })
        .eq('id', insightId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setInsights(prev => 
        prev.map(i => i.id === insightId ? { ...i, acted_on: true } : i)
      );
    } catch (err) {
      console.error('Error marking insight as acted on:', err);
    }
  }, [user]);

  // Dismiss an insight
  const dismiss = useCallback(async (insightId: string) => {
    if (!user) return;

    try {
      const { error: updateError } = await supabase
        .from('ai_insights')
        .update({ dismissed: true })
        .eq('id', insightId)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      setInsights(prev => prev.filter(i => i.id !== insightId));
    } catch (err) {
      console.error('Error dismissing insight:', err);
    }
  }, [user]);

  // Refresh insights (fetch + optionally generate)
  const refreshInsights = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      await fetchInsights();
      await generateInsights();
    } finally {
      setIsLoading(false);
    }
  }, [fetchInsights, generateInsights]);

  // Initial load
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await fetchInsights();
      await generateInsights();
      setIsLoading(false);
    };

    init();
  }, [fetchInsights, generateInsights]);

  return {
    insights,
    isLoading,
    error,
    markActedOn,
    dismiss,
    refreshInsights,
  };
}

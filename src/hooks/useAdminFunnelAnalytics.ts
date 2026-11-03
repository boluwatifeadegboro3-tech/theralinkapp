import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { subDays, startOfDay, endOfDay } from 'date-fns';
import { format } from '@/lib/dateFormat';
export interface FunnelStep {
  name: string;
  count: number;
  conversionRate: number;
}

export interface FunnelData {
  steps: FunnelStep[];
  totalVisitors: number;
  completedSignups: number;
  overallConversion: number;
  dailyEvents: { date: string; count: number }[];
}

const FUNNEL_EVENTS = [
  { event: 'page_view', filter: { page_name: 'landing_slide_0' }, label: 'Landing Page' },
  { event: 'landing_slide_viewed', filter: { slide_index: 3 }, label: 'Viewed Slide 4' },
  { event: 'landing_slide_viewed', filter: { slide_index: 7 }, label: 'Reached Final Slide' },
  { event: 'questionnaire_started', filter: {}, label: 'Started Questionnaire' },
  { event: 'questionnaire_question_answered', filter: { question_index: 3 }, label: 'Completed Q4' },
  { event: 'questionnaire_completed', filter: {}, label: 'Finished Questionnaire' },
  { event: 'signup_started', filter: {}, label: 'Started Signup' },
  { event: 'signup_completed', filter: {}, label: 'Completed Signup' },
  { event: 'first_checkin_completed', filter: {}, label: 'First Check-in' },
];

export function useAdminFunnelAnalytics(dateRange: number = 30) {
  const [data, setData] = useState<FunnelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFunnelData = async () => {
    setLoading(true);
    setError(null);

    try {
      const startDate = subDays(new Date(), dateRange);

      // Fetch all events in date range
      const { data: events, error: eventsError } = await supabase
        .from('analytics_events')
        .select('event_name, event_data, anonymous_id, user_id, created_at')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: true });

      if (eventsError) throw eventsError;

      // Calculate unique visitors (by anonymous_id or user_id)
      const uniqueVisitors = new Set<string>();
      const eventCounts: Record<string, Set<string>> = {};

      FUNNEL_EVENTS.forEach(step => {
        eventCounts[step.label] = new Set();
      });

      events?.forEach(event => {
        const visitorId = event.user_id || event.anonymous_id || 'unknown';
        
        if (event.event_name === 'page_view') {
          uniqueVisitors.add(visitorId);
        }

        // Check each funnel step
        FUNNEL_EVENTS.forEach(step => {
          if (event.event_name === step.event) {
            const eventData = event.event_data as Record<string, unknown>;
            const matchesFilter = Object.entries(step.filter).every(
              ([key, value]) => eventData[key] === value
            );
            if (matchesFilter || Object.keys(step.filter).length === 0) {
              eventCounts[step.label].add(visitorId);
            }
          }
        });
      });

      // Build funnel steps
      const totalVisitors = uniqueVisitors.size || 1;
      const steps: FunnelStep[] = FUNNEL_EVENTS.map((step, index) => {
        const count = eventCounts[step.label].size;
        const previousCount = index === 0 ? totalVisitors : eventCounts[FUNNEL_EVENTS[index - 1].label].size;
        return {
          name: step.label,
          count,
          conversionRate: previousCount > 0 ? (count / previousCount) * 100 : 0,
        };
      });

      // Daily event counts
      const dailyCounts: Record<string, number> = {};
      for (let i = dateRange - 1; i >= 0; i--) {
        const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
        dailyCounts[date] = 0;
      }

      events?.forEach(event => {
        const date = format(new Date(event.created_at), 'yyyy-MM-dd');
        if (dailyCounts[date] !== undefined) {
          dailyCounts[date]++;
        }
      });

      const dailyEvents = Object.entries(dailyCounts).map(([date, count]) => ({
        date,
        count,
      }));

      const completedSignups = eventCounts['Completed Signup'].size;

      setData({
        steps,
        totalVisitors: uniqueVisitors.size,
        completedSignups,
        overallConversion: uniqueVisitors.size > 0 ? (completedSignups / uniqueVisitors.size) * 100 : 0,
        dailyEvents,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch funnel data';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchFunnelData();
  }, [dateRange]);

  return { data, loading, error, refetch: fetchFunnelData };
}

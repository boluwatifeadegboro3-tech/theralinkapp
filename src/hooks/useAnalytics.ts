import { useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import type { Json } from '@/integrations/supabase/types';

const ANONYMOUS_ID_KEY = 'theralink_anonymous_id';

function getAnonymousId(): string {
  let id = localStorage.getItem(ANONYMOUS_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(ANONYMOUS_ID_KEY, id);
  }
  return id;
}

export interface TrackEventOptions {
  eventName: string;
  eventData?: Record<string, Json>;
  pagePath?: string;
}

export function useAnalytics() {
  const { user } = useAuth();
  const anonymousId = useRef(getAnonymousId());

  const track = useCallback(async ({ eventName, eventData = {}, pagePath }: TrackEventOptions) => {
    try {
      await supabase.from('analytics_events').insert([{
        user_id: user?.id || null,
        anonymous_id: user ? null : anonymousId.current,
        event_name: eventName,
        event_data: eventData as Json,
        page_path: pagePath || window.location.pathname,
      }]);
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }, [user]);

  const trackPageView = useCallback((pageName: string, data?: Record<string, Json>) => {
    track({
      eventName: 'page_view',
      eventData: { page_name: pageName, ...data },
    });
  }, [track]);

  return { track, trackPageView };
}

// Standalone function for use outside React components
export async function trackEvent(options: TrackEventOptions & { userId?: string }) {
  const { eventName, eventData = {}, pagePath, userId } = options;
  const anonymousId = userId ? null : getAnonymousId();
  
  try {
    await supabase.from('analytics_events').insert([{
      user_id: userId || null,
      anonymous_id: anonymousId,
      event_name: eventName,
      event_data: eventData as Json,
      page_path: pagePath || (typeof window !== 'undefined' ? window.location.pathname : ''),
    }]);
  } catch (error) {
    console.error('Analytics tracking error:', error);
  }
}

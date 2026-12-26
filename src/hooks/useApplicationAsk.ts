import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { APPLICATION_PARTS, type ApplicationPart } from '@/lib/applicationReview';

/** What an admin asked a waiting applicant to add. Nothing asked, or not readable, means an empty list. */
export function useApplicationAsk(userId: string | null | undefined, refreshKey?: unknown) {
  const [state, setState] = useState<{ user: string | null; parts: ApplicationPart[] }>({ user: null, parts: [] });
  useEffect(() => {
    if (!userId) return;
    let live = true;
    (supabase as any).from('therapist_application_asks').select('items').eq('user_id', userId).limit(1)
      .then(({ data }: { data: { items: string[] }[] | null }) => {
        const items = data?.[0]?.items ?? [];
        if (live) setState({ user: userId, parts: APPLICATION_PARTS.filter((p) => items.includes(p.key)) });
      }, () => { if (live) setState({ user: userId, parts: [] }); });
    return () => { live = false; };
  }, [userId, refreshKey]);
  return { parts: state.user === userId ? state.parts : [], loading: !!userId && state.user !== userId };
}

/** What each part of an application is called, for the admin and the applicant alike. */
export function usePartName() {
  const say = useSay();
  return (key: ApplicationPart['key']) => ({
    name: say('Name and title'),
    registration: say('Registration'),
    experience: say('Experience'),
    photo_id: say('Photo ID'),
    photo: say('Profile photo'),
    about: say('Bio, areas and languages'),
    training: say('Education and training'),
    between: say('Support between sessions'),
  }[key]);
}

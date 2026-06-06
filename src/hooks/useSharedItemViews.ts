import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SharedItemView {
  id: string;
  item_type: string;
  item_id: string;
  therapist_id: string;
  viewed_at: string;
  therapist_name?: string;
}

export function useSharedItemViews(
  itemType: 'check_in' | 'journal' | 'assessment' | 'moment',
  itemIds: string[]
) {
  const [views, setViews] = useState<Record<string, SharedItemView>>({});

  useEffect(() => {
    if (!itemIds.length) return;
    let cancelled = false;

    (async () => {
      const { data } = await supabase
        .from('shared_item_views')
        .select('id,item_type,item_id,therapist_id,viewed_at')
        .eq('item_type', itemType)
        .in('item_id', itemIds);

      if (cancelled || !data) return;

      // Enrich with therapist nickname
      const therapistIds = Array.from(new Set(data.map((d: any) => d.therapist_id)));
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id,nickname,public_display_name')
        .in('id', therapistIds);

      const nameMap = new Map(
        (profiles || []).map((p: any) => [p.id, p.public_display_name || p.nickname || 'your therapist'])
      );

      const map: Record<string, SharedItemView> = {};
      for (const v of data as any[]) {
        map[v.item_id] = { ...v, therapist_name: nameMap.get(v.therapist_id) };
      }
      setViews(map);
    })();

    return () => {
      cancelled = true;
    };
  }, [itemType, itemIds.join(',')]);

  return views;
}

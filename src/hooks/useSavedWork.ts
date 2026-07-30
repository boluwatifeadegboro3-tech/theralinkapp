import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface SavedWorkItem {
  id: string;
  kind: 'tool' | 'journal' | 'assessment';
  label: string;
  preview: string;
  createdAt: string;
  route: string;
}

function titleise(slug: string) {
  return slug
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function previewOf(value: unknown, depth = 0): string {
  if (value == null || depth > 2) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map((v) => previewOf(v, depth + 1)).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>)
      .map((v) => previewOf(v, depth + 1))
      .filter(Boolean)
      .join(' · ');
  }
  return '';
}

/** Recent saved work across therapeutic tools, journal entries and assessments. */
export function useSavedWork(limit = 5) {
  const { user } = useAuth();
  const [items, setItems] = useState<SavedWorkItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);

    const [tools, journals, assessments] = await Promise.all([
      supabase
        .from('user_tool_entries')
        .select('id, tool_type, entry_data, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit),
      supabase
        .from('reflections')
        .select('id, title, a1, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit),
      supabase
        .from('clinical_assessments')
        .select('id, assessment_type, total_score, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit),
    ]);

    const merged: SavedWorkItem[] = [
      ...(tools.data ?? []).map((t) => ({
        id: t.id,
        kind: 'tool' as const,
        label: titleise(t.tool_type ?? 'Exercise'),
        preview: previewOf(t.entry_data).slice(0, 90),
        createdAt: t.created_at ?? '',
        route: '/tools',
      })),
      ...(journals.data ?? []).map((j: any) => ({
        id: j.id,
        kind: 'journal' as const,
        label: j.title || 'Reflection',
        preview: String(j.a1 ?? '').slice(0, 90),
        createdAt: j.created_at ?? '',
        route: '/journal',
      })),
      ...(assessments.data ?? []).map((a) => ({
        id: a.id,
        kind: 'assessment' as const,
        label: `${(a.assessment_type ?? '').toUpperCase()} check`,
        preview: `Score ${a.total_score}`,
        createdAt: a.created_at ?? '',
        route: '/progress',
      })),
    ]
      .filter((i) => i.createdAt)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, limit);

    setItems(merged);
    setLoading(false);
  }, [user, limit]);

  useEffect(() => {
    load();
  }, [load]);

  return { items, loading, refresh: load };
}

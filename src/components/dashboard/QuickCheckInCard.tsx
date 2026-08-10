import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { PrivacyNote } from '@/components/common/PrivacyNote';

const FOREST = '#4a7c6a';
const INK = '#1a1a14';
const INK_SOFT = '#5a564e';

const FACES = [
  { emoji: '😞', label: 'Rough', mood: 2 },
  { emoji: '🙁', label: 'Low', mood: 4 },
  { emoji: '😐', label: 'Okay', mood: 6 },
  { emoji: '🙂', label: 'Good', mood: 8 },
  { emoji: '😄', label: 'Great', mood: 10 },
];

const CARRYING = ['work', 'sleep', 'people', 'money', 'health', 'nothing specific'];

/**
 * Five-second check-in: one mood face plus what's carrying you. Writes to the
 * same check_ins table as the full flow, so streaks and progress both count it.
 */
export function QuickCheckInCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mood, setMood] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const canSave = useMemo(() => mood !== null && !saving, [mood, saving]);

  const toggleTag = (tag: string) => {
    setTags((prev) => {
      if (tag === 'nothing specific') return prev.includes(tag) ? [] : [tag];
      const without = prev.filter((t) => t !== 'nothing specific');
      return without.includes(tag) ? without.filter((t) => t !== tag) : [...without, tag];
    });
  };

  const save = async () => {
    if (!user || mood === null) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('check_ins').insert({
        user_id: user.id,
        mode: 'quick',
        mood_int: mood,
        stress_int: Math.max(1, Math.min(10, 11 - mood)),
        feeling_tags: tags.map((t) => t.replace(/\s+/g, '_')),
      } as any);
      if (error) throw error;
      setSaved(true);
      try {
        window.dispatchEvent(new CustomEvent('theralink:check-in-saved'));
      } catch { /* ignore */ }
      toast.success('Logged. Thank you for checking in.');
    } catch (e) {
      console.warn('quick check-in failed', e);
      toast.error("That didn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    return (
      <section className="rounded-2xl p-5 bg-card border border-card-border">
        <p className="text-[14px] font-medium" style={{ color: INK }}>Logged for today.</p>
        <button
          onClick={() => navigate('/check-in')}
          className="mt-1 text-[12.5px] underline"
          style={{ color: FOREST }}
        >
          Add more detail
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl p-5 bg-card border border-card-border">
      <p className="eyebrow" style={{ color: FOREST }}>Quick check-in</p>
      <p className="text-[14px] font-medium mt-1" style={{ color: INK }}>How are you right now?</p>

      <div className="mt-3 flex items-center justify-between gap-1">
        {FACES.map((f) => (
          <button
            key={f.mood}
            type="button"
            onClick={() => setMood(f.mood)}
            aria-label={f.label}
            aria-pressed={mood === f.mood}
            className="flex flex-col items-center gap-1 rounded-xl px-2 py-2 transition-colors"
            style={{
              background: mood === f.mood ? 'rgba(74,124,106,0.12)' : 'transparent',
              border: `1px solid ${mood === f.mood ? 'rgba(74,124,106,0.35)' : 'transparent'}`,
            }}
          >
            <span className="text-xl leading-none">{f.emoji}</span>
            <span className="text-[10.5px]" style={{ color: INK_SOFT }}>{f.label}</span>
          </button>
        ))}
      </div>

      <p className="text-[12px] mt-4 mb-2" style={{ color: INK_SOFT }}>What's carrying you?</p>
      <div className="flex flex-wrap gap-1.5">
        {CARRYING.map((tag) => {
          const active = tags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              aria-pressed={active}
              className="rounded-full px-3 py-1.5 text-[12px] transition-colors"
              style={{
                background: active ? FOREST : 'transparent',
                color: active ? '#fff' : INK_SOFT,
                border: `1px solid ${active ? FOREST : 'rgba(0,0,0,0.10)'}`,
              }}
            >
              {tag}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={save}
          disabled={!canSave}
          className="rounded-full px-4 py-2 text-[13px] font-medium disabled:opacity-50"
          style={{ background: FOREST, color: '#fff' }}
        >
          {saving ? 'Saving…' : 'Log it'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/check-in')}
          className="text-[12.5px] underline"
          style={{ color: INK_SOFT }}
        >
          More detail
        </button>
      </div>

      <PrivacyNote className="mt-3" />
    </section>
  );
}

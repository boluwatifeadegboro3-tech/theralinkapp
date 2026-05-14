import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function Overwhelmed() {
  usePageMeta({ title: 'Put some things down — Theralink', description: '' });
  const navigate = useNavigate();
  const { user } = useAuth();
  const [items, setItems] = useState<string[]>(['']);
  const [parked, setParked] = useState(false);

  const update = (i: number, v: string) => {
    const next = [...items];
    next[i] = v;
    setItems(next);
  };
  const add = () => setItems([...items, '']);

  const persist = async () => {
    const filtered = items.map((s) => s.trim()).filter(Boolean);
    if (!filtered.length || !user?.id) return;
    try {
      await supabase.from('captured_moments').insert({
        user_id: user.id,
        kind: 'overwhelm_list',
        text: filtered.join('\n— '),
        source: 'moment_overwhelmed',
      });
    } catch {
      // soft fail — listing alone is the medicine
    }
  };

  const handlePick = async () => {
    const filtered = items.map((s) => s.trim()).filter(Boolean);
    if (!filtered.length) return;
    await persist();
    const first = encodeURIComponent(filtered[0]);
    navigate(`/journal/new?prompt=${first}`);
  };

  const handleParkIt = async () => {
    await persist();
    setParked(true);
  };

  return (
    <MomentChrome background="linear-gradient(180deg, #f7f4ef 0%, #efeae0 100%)">
      <div className="pt-4 pb-2">
        <h1
          className="text-[30px] font-medium leading-[1.1] tracking-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1e3a2f' }}
        >
          Put some <em style={{ color: '#4a7c6a' }}>things</em> down here
        </h1>
        <p className="text-[14px] mt-2" style={{ color: '#5a544c' }}>
          you don't have to carry all of it right now.
        </p>
        <p
          className="text-[14px] mt-5 italic"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: '#4a7c6a' }}
        >
          What's been heaviest today?
        </p>
      </div>

      {!parked ? (
        <>
          <div className="space-y-2 mt-4">
            {items.map((v, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white"
                style={{ border: '1px solid rgba(74,124,106,0.18)' }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: '#4a7c6a' }}
                />
                <input
                  value={v}
                  onChange={(e) => update(i, e.target.value)}
                  placeholder="one thing on its own line…"
                  className="flex-1 bg-transparent outline-none text-[14px] placeholder:opacity-40"
                  style={{ color: '#2a2620' }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={add}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-[13px]"
              style={{
                border: '1px dashed rgba(74,124,106,0.4)',
                color: '#4a7c6a',
                background: 'transparent',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              Add another…
            </button>
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={handlePick}
              className="w-full px-5 py-3.5 rounded-full text-[14px] font-medium transition-opacity hover:opacity-90"
              style={{ background: '#1e3a2f', color: '#f7f4ef' }}
            >
              Pick one to look at →
            </button>
            <button
              type="button"
              onClick={handleParkIt}
              className="text-[13px] underline-offset-4 hover:underline"
              style={{ color: '#5a544c' }}
            >
              Or just leave it here and be done
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p
            className="text-[22px] italic mb-2"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1e3a2f' }}
          >
            It's set down.
          </p>
          <p className="text-[13px]" style={{ color: '#5a544c' }}>
            You don't have to pick any of it back up tonight.
          </p>
          <MomentReflection momentId="overwhelmed" />
        </div>
      )}
    </MomentChrome>
  );
}

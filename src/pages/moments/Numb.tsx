import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, Hand, Music } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

const INK = '#2f2b26';
const SOFT = 'rgba(47,43,38,0.6)';

const PROMPTS = [
  { icon: Eye, label: 'Notice one thing you can see', body: 'Just name it out loud. Anything.' },
  { icon: Hand, label: 'Feel something with your hands', body: 'Texture, temperature, weight.' },
  { icon: Music, label: 'One sound you can hear right now', body: 'Let it be enough.' },
];

/** 02 · I feel numb — muted warm grey. Staying with it, not breaking through it. */
export default function Numb() {
  usePageMeta({ title: 'Feeling numb. Theralink', description: '' });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [seen, setSeen] = useState<number[]>([]);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (searchParams.get('reflect') === '1') setDone(true);
  }, [searchParams]);

  const toggle = (i: number) =>
    setSeen((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <MomentChrome
      background="linear-gradient(180deg, #d9d5cd 0%, #cfcac1 60%, #d4d0c8 100%)"
      labelColor="rgba(47,43,38,0.4)"
    >
      {!done ? (
        <div className="pt-4">
          <h1
            className="text-[26px] leading-tight"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: INK }}
          >
            Numbness is protection. <em>Let's stay with it gently.</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            You don't have to feel more. Just notice what's here.
          </p>

          <p
            className="text-[14px] italic mt-6 mb-6"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(47,43,38,0.78)' }}
          >
            “Numb isn't nothing. It's the mind asking for a pause. That's allowed.”
          </p>

          <div className="flex flex-col gap-2.5">
            {PROMPTS.map((p, i) => {
              const Icon = p.icon;
              const active = seen.includes(i);
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => toggle(i)}
                  aria-pressed={active}
                  className="flex items-start gap-3 text-left rounded-2xl px-4 py-3.5 transition-colors"
                  style={{
                    background: active ? 'rgba(47,43,38,0.07)' : 'rgba(255,255,255,0.35)',
                    border: `1px solid ${active ? 'rgba(47,43,38,0.22)' : 'rgba(47,43,38,0.10)'}`,
                    color: INK,
                  }}
                >
                  <Icon className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                  <span>
                    <span className="block text-[14px]">{p.label}</span>
                    <span className="block text-[12.5px]" style={{ color: SOFT }}>{p.body}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11.5px] mt-2" style={{ color: SOFT }}>Each one is skippable.</p>

          <div className="mt-7">
            <label className="text-[13px]" style={{ color: INK }}>
              What does numb feel like in your body today?
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="No pressure. A word is fine."
              className="mt-2 w-full rounded-2xl p-3.5 text-[14px] bg-transparent outline-none resize-none"
              style={{ border: '1px solid rgba(47,43,38,0.16)', color: INK }}
            />
          </div>

          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => navigate('/thera?from=moment_numb')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{ background: 'rgba(255,255,255,0.45)', border: '1px solid rgba(47,43,38,0.14)', color: INK }}
            >
              Talk to Thera
            </button>
            <button
              type="button"
              onClick={() => setDone(true)}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{ background: 'rgba(47,43,38,0.08)', border: '1px solid rgba(47,43,38,0.18)', color: INK }}
            >
              That's enough
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: INK }}>
            You stayed with it. That counts.
          </p>
          <MomentReflection
            momentId="numb"
            pillBg="rgba(255,255,255,0.5)"
            pillBorder="rgba(47,43,38,0.14)"
            pillText={INK}
            accentColor="#7a736a"
          />
        </div>
      )}
    </MomentChrome>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCcw, ListChecks, PenLine, ArrowLeft } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';

type Step = 'list' | 'look' | 'reframe' | 'breakdown' | 'parked';

export default function Overwhelmed() {
  usePageMeta({ title: 'Put some things down. Theralink', description: '' });
  const navigate = useNavigate();
  const { user } = useAuth();
  const [items, setItems] = useState<string[]>(['']);
  const [step, setStep] = useState<Step>('list');
  const [picked, setPicked] = useState<string>('');
  const [reframe, setReframe] = useState('');
  const [steps, setSteps] = useState<string[]>(['', '', '']);

  const update = (i: number, v: string) => {
    const next = [...items];
    next[i] = v;
    setItems(next);
  };
  const add = () => setItems([...items, '']);
  const updateStep = (i: number, v: string) => {
    const next = [...steps];
    next[i] = v;
    setSteps(next);
  };

  const persist = async (kind: string, text: string, meta?: Record<string, unknown>) => {
    if (!text.trim() || !user?.id) return;
    try {
      await supabase.from('captured_moments').insert({
        user_id: user.id,
        kind,
        text: text.trim(),
        source: 'moment_overwhelmed',
        ...(meta ? { metadata: meta as any } : {}),
      });
    } catch {
      // soft fail — listing alone is the medicine
    }
  };

  const handlePick = async () => {
    const filtered = items.map((s) => s.trim()).filter(Boolean);
    if (!filtered.length) return;
    await persist('overwhelm_list', filtered.join('\n. '));
    setPicked(filtered[0]);
    setStep('look');
  };

  const handleParkIt = async () => {
    const filtered = items.map((s) => s.trim()).filter(Boolean);
    if (filtered.length) await persist('overwhelm_list', filtered.join('\n. '));
    setStep('parked');
  };

  const handleReframeSave = async () => {
    await persist('overwhelm_reframe', reframe, { original: picked });
    setStep('parked');
  };

  const handleBreakdownSave = async () => {
    const cleaned = steps.map((s) => s.trim()).filter(Boolean);
    if (!cleaned.length) return;
    await persist('overwhelm_breakdown', cleaned.join('\n- '), { original: picked });
    setStep('parked');
  };

  const handleWriteAbout = async () => {
    await persist('overwhelm_write_link', picked);
    navigate(`/journal/new?prompt=${encodeURIComponent(picked)}`);
  };

  const heading = 'Put some';
  const gold = 'things';
  const tail = 'down here';

  return (
    <MomentChrome background="linear-gradient(180deg, #f7f4ef 0%, #efeae0 100%)">
      <div className="pt-4 pb-2">
        {step !== 'list' && step !== 'parked' && (
          <button
            type="button"
            onClick={() => setStep('list')}
            className="inline-flex items-center gap-1.5 text-[13px] mb-3 opacity-75 hover:opacity-100"
            style={{ color: '#4a7c6a' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to the list
          </button>
        )}
        <h1
          className="text-[30px] font-medium leading-[1.1] tracking-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1e3a2f' }}
        >
          {step === 'list' && (
            <>
              {heading} <em style={{ color: '#4a7c6a' }}>{gold}</em> {tail}
            </>
          )}
          {step === 'look' && <>Which one wants a little air?</>}
          {step === 'reframe' && <>A softer way to hold it</>}
          {step === 'breakdown' && <>Make it smaller</>}
          {step === 'parked' && <>It's set down.</>}
        </h1>
        {step === 'list' && (
          <p className="text-[14px] mt-2" style={{ color: '#5a544c' }}>
            you don't have to carry all of it right now.
          </p>
        )}
      </div>

      {step === 'list' && (
        <>
          <p
            className="text-[14px] mt-3 italic"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: '#4a7c6a' }}
          >
            What's been heaviest today?
          </p>
          <div className="space-y-2 mt-4">
            {items.map((v, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-card"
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
      )}

      {step === 'look' && (
        <>
          <div
            className="mt-4 px-4 py-3 rounded-2xl bg-card"
            style={{ border: '1px solid rgba(74,124,106,0.22)' }}
          >
            <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: '#4a7c6a' }}>
              What you picked
            </p>
            <p className="text-[15px]" style={{ color: '#2a2620' }}>{picked}</p>
          </div>
          <p className="text-[13px] mt-5 mb-3" style={{ color: '#5a544c' }}>
            Choose how you'd like to look at it.
          </p>
          <div className="space-y-2.5">
            <ChoiceButton
              icon={<RefreshCcw className="w-4 h-4" />}
              title="Reframe it"
              body="Write a softer, more balanced way to see this."
              onClick={() => setStep('reframe')}
            />
            <ChoiceButton
              icon={<ListChecks className="w-4 h-4" />}
              title="Break it down"
              body="Turn it into one to three tiny next steps."
              onClick={() => setStep('breakdown')}
            />
            <ChoiceButton
              icon={<PenLine className="w-4 h-4" />}
              title="Write about it"
              body="Open your journal and unpack it in your own words."
              onClick={handleWriteAbout}
            />
          </div>
        </>
      )}

      {step === 'reframe' && (
        <>
          <p className="text-[13px] mt-4 mb-3" style={{ color: '#5a544c' }}>
            About: <span style={{ color: '#1e3a2f' }}>{picked}</span>
          </p>
          <textarea
            value={reframe}
            onChange={(e) => setReframe(e.target.value.slice(0, 400))}
            placeholder="If a kind friend saw this, what would they say?"
            rows={5}
            className="w-full rounded-2xl bg-card px-4 py-3 text-[14px] outline-none"
            style={{ border: '1px solid rgba(74,124,106,0.22)', color: '#2a2620' }}
          />
          <button
            type="button"
            disabled={!reframe.trim()}
            onClick={handleReframeSave}
            className="mt-4 w-full px-5 py-3.5 rounded-full text-[14px] font-medium disabled:opacity-40"
            style={{ background: '#1e3a2f', color: '#f7f4ef' }}
          >
            Save this reframe
          </button>
        </>
      )}

      {step === 'breakdown' && (
        <>
          <p className="text-[13px] mt-4 mb-3" style={{ color: '#5a544c' }}>
            About: <span style={{ color: '#1e3a2f' }}>{picked}</span>
          </p>
          <div className="space-y-2">
            {steps.map((s, i) => (
              <input
                key={i}
                value={s}
                onChange={(e) => updateStep(i, e.target.value)}
                placeholder={`Tiny step ${i + 1}…`}
                className="w-full rounded-2xl bg-card px-4 py-3 text-[14px] outline-none"
                style={{ border: '1px solid rgba(74,124,106,0.22)', color: '#2a2620' }}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={steps.every((s) => !s.trim())}
            onClick={handleBreakdownSave}
            className="mt-4 w-full px-5 py-3.5 rounded-full text-[14px] font-medium disabled:opacity-40"
            style={{ background: '#1e3a2f', color: '#f7f4ef' }}
          >
            Save these steps
          </button>
        </>
      )}

      {step === 'parked' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="text-[13px]" style={{ color: '#5a544c' }}>
            You don't have to pick any of it back up tonight.
          </p>
          <MomentReflection momentId="overwhelmed" />
        </div>
      )}
    </MomentChrome>
  );
}

function ChoiceButton({
  icon,
  title,
  body,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left px-4 py-3.5 rounded-2xl bg-card transition-all hover:-translate-y-0.5 hover:shadow-sm"
      style={{ border: '1px solid rgba(74,124,106,0.22)' }}
    >
      <div className="flex items-start gap-3">
        <span
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'rgba(74,124,106,0.12)', color: '#4a7c6a' }}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-medium" style={{ color: '#1e3a2f' }}>{title}</p>
          <p className="text-[12.5px] mt-0.5" style={{ color: '#5a544c' }}>{body}</p>
        </div>
      </div>
    </button>
  );
}

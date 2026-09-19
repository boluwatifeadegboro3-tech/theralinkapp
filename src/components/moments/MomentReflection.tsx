import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRight, Sparkles, LifeBuoy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSmartBack } from '@/hooks/useSmartBack';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { useActionCompletion } from '@/hooks/useActionCompletion';

interface MomentReflectionProps {
  momentId: string;
  textColor?: string;
  pillBg?: string;
  pillBorder?: string;
  pillText?: string;
  accentColor?: string;
}

type Answer = 'better' | 'same' | 'worse';

interface NextAction {
  label: string;
  body: string;
  /** In-app destination. Omitted for off-app, real-life actions. */
  to?: string;
}

/**
 * Pool of next actions offered when the user says "same" or "worse". Mixes
 * in-app tools with real, off-app actions (which render without a link —
 * there's nothing to click through to). Kept per-moment so the suggestion
 * stays relevant to what they're actually experiencing.
 */
const ACTION_POOLS: Record<string, NextAction[]> = {
  spiralling: [
    { label: 'Splash cold water on your face', body: 'Shocks the nervous system out of the loop. 10 seconds is enough.' },
    { label: 'Step outside for a minute', body: 'Change of air, change of light. Even a doorway counts.' },
    { label: 'Try a 30-second cold reset', body: 'A guided reset for when breathing alone is not cutting through.', to: '/tools/cold-reset' },
    { label: 'Call or text someone', body: "Doesn't have to be about this. Just hearing a voice can ground you." },
    { label: 'Try grounding instead', body: '5-4-3-2-1 through your senses, one at a time.', to: '/moments/ground' },
    { label: 'Talk to Thera', body: 'Say what is looping, out loud or typed. Naming it slows it.', to: '/thera?from=moment_spiralling' },
  ],
  overwhelmed: [
    { label: 'Step outside for a minute', body: "Leave the room the list is in, even briefly." },
    { label: 'Drink a full glass of water', body: 'Small, doable, done. That counts as a win right now.' },
    { label: 'Stretch your arms overhead', body: '20 seconds. Shoulders down, exhale on the way out.' },
    { label: 'Try grounding instead', body: 'Come back into your body before you come back to the list.', to: '/moments/ground' },
    { label: 'Write just one line', body: "Not the plan. Just what's loudest right now.", to: '/journal/new' },
    { label: 'Talk to Thera', body: 'Let someone else help sort the pile.', to: '/thera?from=moment_overwhelmed' },
  ],
  ground: [
    { label: 'Hold something cold', body: 'Ice, a cold drink, cold water on your wrists.' },
    { label: 'Press your feet into the floor', body: 'Notice the actual contact. Push down for a few seconds.' },
    { label: 'Name three sounds you can hear', body: 'Near, far, near again. No need to identify them.' },
    { label: 'Cold water', body: 'A splash on the face resets faster than most tools.', to: '/tools?focus=cold_water' },
    { label: 'Try a slower breathing pattern', body: 'Longer exhale than inhale, a few rounds.', to: '/moments/spiralling' },
    { label: 'Talk to Thera', body: "Say out loud where you are and what's around you.", to: '/thera?from=moment_ground' },
  ],
  faraway: [
    { label: 'Hold something with texture', body: 'A fabric, a wall, your own hands. Notice the detail.' },
    { label: 'Say your name and today\'s date out loud', body: 'Small facts pull you back into the room.' },
    { label: 'Splash cold water on your face', body: 'A sharp, physical anchor back into your body.' },
    { label: 'Slow body scan', body: 'Move attention through your body, piece by piece.', to: '/tools?focus=body_scan' },
    { label: 'Step outside for a minute', body: 'Fresh air and a change of scene can pull you back in.' },
    { label: 'Talk to Thera', body: "Describe what far away feels like right now.", to: '/thera?from=moment_faraway' },
  ],
  anger: [
    { label: 'Shake your hands out hard', body: '15 seconds. Let the tension leave through your hands.' },
    { label: 'Step outside or into another room', body: 'Distance from the trigger, even for a minute, helps.' },
    { label: 'Move it through your body', body: '90 seconds of fists, breath, motion.', to: '/moments/anger' },
    { label: 'Drink some cold water', body: 'A small physical reset while the heat settles.' },
    { label: 'Write what you can\'t say', body: "Private. Nobody sees it. Let it out on the page.", to: '/moments/anger' },
    { label: 'Talk to Thera', body: 'Say what crossed the line, without an audience.', to: '/thera?from=moment_anger' },
  ],
  grief: [
    { label: 'Sit with a photo or object of theirs', body: 'No task attached. Just be with it for a minute.' },
    { label: 'Step outside for a minute', body: 'Air on your face while the wave passes.' },
    { label: 'Breathe through this wave', body: '90 seconds of slow, witnessed breath.', to: '/moments/spiralling' },
    { label: 'Write something to them', body: 'An unsent letter. Stays private to you.', to: '/journal/new?prompt=Unsent%20letter' },
    { label: 'Call someone who knew them', body: 'You don\'t have to explain the wave. They may feel it too.' },
    { label: 'Talk to Thera', body: 'Let someone hold this wave with you.', to: '/thera?from=moment_grief' },
  ],
  cant_sleep: [
    { label: 'Let the thoughts out on paper', body: "Whatever is still awake in your head. It can wait until morning.", to: '/moments/cant-sleep' },
    { label: 'Lie still and scan your body', body: 'Head to toe, slowly. No goal but noticing.' },
    { label: 'Get up for five minutes', body: 'Dim light, no screen. Then come back to bed.' },
    { label: 'Breathe 4-7-8 for six rounds', body: 'The rhythm that signals rest.', to: '/moments/cant-sleep' },
    { label: 'Talk to Thera', body: "Say what's keeping you up. Nobody else is awake to hear it.", to: '/thera?from=moment_cant_sleep' },
  ],
  numb: [
    { label: 'Hold something cold or textured', body: 'Sensation before feeling. No pressure to feel more.' },
    { label: 'Name one thing you can hear', body: 'Let it be enough.' },
    { label: 'Move your body slowly for a minute', body: 'Stretch, walk the room. Gentle, not energising.' },
    { label: 'Write one line about the numbness', body: 'Even "I feel nothing" counts.', to: '/journal/new' },
    { label: 'Talk to Thera', body: 'Describe the flatness without having to fix it.', to: '/thera?from=moment_numb' },
  ],
  anxious: [
    { label: 'Ask: now, or might-happen?', body: 'The question that interrupts the loop.', to: '/moments/anxious' },
    { label: 'Four slow breaths, longer out than in', body: 'Signals safety to the body.' },
    { label: 'Write the worry down in one sentence', body: 'On the page it stops growing.', to: '/journal/new' },
    { label: 'Step outside or open a window', body: 'Cooler air changes the state faster than thinking does.' },
    { label: 'Try grounding instead', body: 'Come into your senses before the thoughts.', to: '/moments/ground' },
    { label: 'Talk to Thera', body: "Name what's driving it out loud.", to: '/thera?from=moment_anxious' },
  ],
  overthinking: [
    { label: 'Circuit break — 60 seconds', body: 'Stand up, shake it out, look across the room.', to: '/moments/overthinking' },
    { label: 'Write the looping thought down', body: 'Externalise before you try to interrupt.', to: '/journal/new' },
    { label: 'Set the thought a time slot', body: '"I will think about this at 6pm." Then leave it there.' },
    { label: 'Do one physical, small task', body: 'Dishes, tidying, a short walk. The body breaks the loop.' },
    { label: 'Talk to Thera', body: "See what's underneath the loop.", to: '/thera?from=moment_overthinking' },
  ],
  low: [
    { label: 'One small act of care', body: 'Water, warmth, a short walk. Just one.' },
    { label: 'Name today\'s weight in one word', body: "You don't have to explain it.", to: '/moments/low' },
    { label: 'Message one person, two lines', body: "No need to say you're low. Contact is the point." },
    { label: 'Write what would help right now', body: 'Even if it\'s "I don\'t know."', to: '/journal/new' },
    { label: 'Talk to Thera', body: 'Somewhere to put the heaviness.', to: '/thera?from=moment_low' },
  ],
  lonely: [
    { label: 'Write the unsent letter', body: "To whoever you're actually missing.", to: '/moments/lonely' },
    { label: 'Send one message, no agenda', body: 'Someone you haven\'t spoken to in a while.' },
    { label: 'Be around people without talking', body: 'A café, a park bench, a shop. Proximity counts.' },
    { label: 'Sit in a Circle', body: 'Other people, same kind of week.', to: '/circles' },
    { label: 'Talk to Thera', body: 'Not a replacement for real connection. Just a presence right now.', to: '/thera?from=moment_lonely' },
  ],
  panicky: [
    { label: 'Cold water on your face or wrists', body: 'Activates the dive reflex. Fastest body reset there is.' },
    { label: 'Press your feet hard into the floor', body: 'Feel the ground. You are physically safe right now.' },
    { label: 'Breathe out longer than you breathe in', body: 'In for 4. Out for 8. Until the wave passes.', to: '/moments/panicky' },
    { label: 'Try grounding instead', body: 'Senses, one at a time.', to: '/moments/ground' },
    { label: 'Talk to Thera', body: "Stay with someone while it passes.", to: '/thera?from=moment_panicky' },
  ],
};

const DEFAULT_POOL: NextAction[] = ACTION_POOLS.spiralling;

function momentLabel(momentId: string): string {
  return momentId.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** True when a suggested action's destination is the page already on screen. */
function isSelfLink(to: string, currentPathname: string): boolean {
  return to.split('?')[0] === currentPathname;
}

// First-person phrasing for the saved-reflection sentence. momentId names the
// feeling/state (e.g. "anxious"), not an action, so "Anxious helped today"
// reads as nonsense — this makes the sentence grammatical: "This helped when
// I felt anxious."
const REFLECTION_PHRASE: Record<string, string> = {
  spiralling: 'when I was spiralling',
  overwhelmed: 'when I felt overwhelmed',
  ground: 'grounding myself',
  faraway: 'when I felt far away',
  anger: 'when I felt angry',
  grief: 'sitting with grief',
  cant_sleep: "when I couldn't sleep",
  numb: 'when I felt numb',
  anxious: 'when I felt anxious',
  overthinking: 'when I was overthinking',
  low: 'when I felt low',
  lonely: 'when I felt lonely',
  panicky: 'when I felt panicky',
};

/**
 * Optional reflection footer after a moment's primary tool.
 * "Better" ends the loop. "Same"/"worse" keep offering a fresh next action —
 * never one already shown this session — until the user reports "better".
 */
export function MomentReflection({
  momentId,
  textColor = 'rgba(42,38,32,0.7)',
  pillBg = 'rgba(255,255,255,0.6)',
  pillBorder = 'rgba(74,124,106,0.25)',
  pillText = 'hsl(var(--forest))',
  accentColor = 'hsl(var(--sage))',
}: MomentReflectionProps) {
  const { goBack } = useSmartBack('/dashboard');
  const navigate = useNavigate();
  const location = useLocation();
  const [savingReflection, setSavingReflection] = useState(false);
  const { user } = useAuth();
  const { logCompletion, logOutcome } = useActionCompletion();
  const [answered, setAnswered] = useState<Answer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [offeredLabels, setOfferedLabels] = useState<string[]>([]);
  const [currentAction, setCurrentAction] = useState<NextAction | null>(null);
  const [rounds, setRounds] = useState(0);

  const pool = useMemo(() => ACTION_POOLS[momentId] ?? DEFAULT_POOL, [momentId]);

  const pickNextAction = (exclude: string[]): NextAction => {
    const remaining = pool.filter((a) => !exclude.includes(a.label));
    const candidates = remaining.length ? remaining : pool; // pool exhausted — start a fresh lap
    return candidates[Math.floor(Math.random() * candidates.length)];
  };

  const log = async (answer: Answer) => {
    if (submitting) return;
    setSubmitting(true);
    setAnswered(answer);
    if (user?.id) {
      try {
        await supabase.from('user_tool_entries').insert({
          user_id: user.id,
          tool_type: `moment_${momentId}`,
          entry_data: { mood_after: answer, source: 'moment_reflection', round: rounds + 1 } as any,
          // This moment has been worked through and rated, so it is finished —
          // it must not reappear under "Your saved work".
          completed_at: new Date().toISOString(),
        } as any);
        triggerIntelligenceUpdate();
      } catch {/* silent */}
      try {
        const completionId = await logCompletion({
          actionTitle: momentLabel(momentId),
          actionSource: 'moment',
          sourceId: momentId,
          focusArea: momentId,
          route: `/moments/${momentId}`,
        });
        if (completionId) {
          await logOutcome(completionId, {
            emotionalStateAfter: [answer],
            foundHelpful: answer === 'better' ? true : answer === 'worse' ? false : null,
          });
        }
      } catch {/* silent */}
    }
    if (answer !== 'better') {
      const next = pickNextAction(offeredLabels);
      setOfferedLabels((prev) => [...prev, next.label]);
      setCurrentAction(next);
      setRounds((r) => r + 1);
    }
    setSubmitting(false);
  };

  const tryAgain = () => {
    setAnswered(null);
  };

  /**
   * Keep the win. Saves a short reflection into the same history everything
   * else lands in, then offers the person a way to read it back.
   */
  const saveAsReflection = async () => {
    if (!user?.id || savingReflection) return;
    setSavingReflection(true);
    const label = momentLabel(momentId);
    const phrase = REFLECTION_PHRASE[momentId] ?? label.toLowerCase();
    const body = `This helped ${phrase}. I felt better afterwards.`;
    const { error } = await (supabase as any).from('check_ins').insert({
      user_id: user.id,
      mode: 'reflection',
      title: label,
      reflection_text: body,
      free_text: body,
      feeling_tags: [momentId],
    });
    setSavingReflection(false);
    if (error) {
      toast.error('Could not save that reflection');
      return;
    }
    toast.success('Saved to your history', {
      action: { label: 'View', onClick: () => navigate('/history?tab=reflections') },
    });
  };

  if (answered === 'better') {
    return (
      <div className="mt-10 mb-2 max-w-md mx-auto px-4 animate-in fade-in duration-500">
        <div
          className="rounded-2xl p-5 text-center"
          style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
        >
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-full mb-3"
               style={{ background: accentColor, color: 'hsl(var(--cream))' }}>
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="font-display text-lg mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            Good. that's worth noticing.
          </p>
          <p className="text-sm opacity-80 mb-4">Tiny wins land in the nervous system. Want to capture it?</p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={savingReflection}
              onClick={saveAsReflection}
              className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors disabled:opacity-70"
              style={{ background: accentColor, color: 'hsl(var(--cream))' }}
            >
              <span>{savingReflection ? 'Saving…' : 'Save as a reflection'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
              style={{ background: accentColor, color: 'hsl(var(--cream))' }}
            >
              <span>Back to dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => goBack()}
              className="text-[12px] mt-1 underline-offset-4 hover:underline opacity-60"
              style={{ color: pillText }}
            >
              just close this
            </button>
          </div>
        </div>
      </div>
    );
  }

  if ((answered === 'same' || answered === 'worse') && currentAction) {
    const title = answered === 'worse' ? "Thanks for telling the truth." : "Okay. Sometimes it takes more than one pass.";
    return (
      <div className="mt-10 mb-2 max-w-md mx-auto px-4 animate-in fade-in duration-500">
        <div
          className="rounded-2xl p-5 text-center"
          style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
        >
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-full mb-3"
               style={{ background: accentColor, color: 'hsl(var(--cream))' }}>
            {answered === 'worse' ? <LifeBuoy className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          </div>
          <p className="font-display text-lg mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            {title}
          </p>
          <div className="rounded-xl p-3.5 mt-3 mb-4 text-left" style={{ background: 'rgba(0,0,0,0.04)' }}>
            <p className="text-sm font-medium mb-1">{currentAction.label}</p>
            <p className="text-[13px] opacity-80">{currentAction.body}</p>
            {!currentAction.to && (
              <p className="text-[11px] mt-1.5 opacity-60 italic">something to do, not somewhere to click</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {currentAction.to && (
              isSelfLink(currentAction.to, location.pathname) ? (
                // A same-page "do it again" action (e.g. "Ask: now, or
                // might-happen?" while already on /moments/anxious) — a
                // <Link> to the exact current URL is a no-op in React
                // Router, so it silently did nothing when tapped. A full
                // reload genuinely restarts the moment from its first step.
                <button
                  type="button"
                  onClick={() => { window.location.href = currentAction.to!; }}
                  className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
                  style={{ background: accentColor, color: 'hsl(var(--cream))' }}
                >
                  <span>{currentAction.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  to={
                    // Journaling and Cold Reset are genuinely separate features
                    // — once they finish there, bring them back here and ask
                    // "how are you now" instead of stranding them there.
                    currentAction.to.startsWith('/journal/new') || currentAction.to.startsWith('/tools/cold-reset')
                      ? `${currentAction.to}${currentAction.to.includes('?') ? '&' : '?'}returnTo=${encodeURIComponent(`/moments/${momentId}?reflect=1`)}`
                      : currentAction.to
                  }
                  className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
                  style={{ background: accentColor, color: 'hsl(var(--cream))' }}
                >
                  <span>{currentAction.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )
            )}
            <button
              type="button"
              onClick={tryAgain}
              className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
              style={currentAction.to ? { border: `1px solid ${pillBorder}`, color: pillText } : { background: accentColor, color: 'hsl(var(--cream))' }}
            >
              <span>I tried it. how do I feel now?</span>
            </button>
            <button
              type="button"
              onClick={() => goBack()}
              className="text-[12px] mt-1 underline-offset-4 hover:underline opacity-60"
              style={{ color: pillText }}
            >
              just close this
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 mb-2 text-center animate-in fade-in duration-700">
      <p
        className="text-[15px] mb-4 italic"
        style={{ fontFamily: "'Cormorant Garamond', serif", color: textColor }}
      >
        How are you now?
      </p>
      <div className="flex items-center justify-center gap-2 mb-3">
        {(['better', 'same', 'worse'] as Answer[]).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => log(a)}
            disabled={submitting}
            className="px-5 py-2 rounded-full text-[13px] transition-all disabled:opacity-50"
            style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
          >
            {a}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => goBack()}
        className="text-[11px] underline-offset-4 hover:underline"
        style={{ color: textColor, opacity: 0.6 }}
      >
        skip
      </button>
    </div>
  );
}

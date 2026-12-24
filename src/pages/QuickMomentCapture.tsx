import { startTransition, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CloudRain, Lightbulb, MessageSquareText, Trophy, CloudLightning } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { rememberFromText } from '@/lib/memory';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';
import { noticeWriting } from '@/lib/crisisWatch';

const CAPTURE_TYPES = [
  { id: 'feeling', title: "How I'm feeling", prompt: 'What is here for you right now?', icon: CloudRain },
  { id: 'happened', title: 'Something that happened', prompt: 'What happened, and what would you like to remember about it?', icon: MessageSquareText },
  { id: 'difficult', title: 'A difficult moment', prompt: 'What felt difficult? You can write as much or as little as you need.', icon: CloudLightning },
  { id: 'thought', title: 'A thought to reflect on', prompt: 'What thought would you like to set down and look at?', icon: Lightbulb },
  { id: 'proud', title: "Something I'm proud of", prompt: 'What did you do, handle, notice or get through?', icon: Trophy },
] as const;

type CaptureType = typeof CAPTURE_TYPES[number]['id'];

export default function QuickMomentCapture() {
  usePageMeta({ title: 'Capture a moment | Theralink', description: 'Save a feeling, event, difficult moment, thought or personal win.' });
  const say = useSay();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [type, setType] = useState<CaptureType>('feeling');
  const [text, setText] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const guard = useUnsavedChangesGuard(Boolean(text.trim()));
  const selected = CAPTURE_TYPES.find((item) => item.id === type)!;

  useEffect(() => {
    // Saving always opens History; warm it while the person is writing so
    // the navigation does not need a blank suspense screen on a phone.
    void import('@/pages/History');
  }, []);

  const save = async () => {
    if (!user || !text.trim() || saving) return;
    setSaving(true);
    const { error } = await supabase.from('check_ins').insert({
      user_id: user.id,
      entry_type: 'moment',
      mode: 'moment',
      moment_type: `quick_${type}`,
      title: say(selected.title),
      reflection_text: text.trim(),
      mood_int: mood,
      feeling_tags: [],
      additional_notes: { capture_type: type },
    });
    setSaving(false);
    if (error) {
      toast({ title: say("Couldn't save this moment"), description: say('Your words are still here. Please try again.'), variant: 'destructive' });
      return;
    }
    window.dispatchEvent(new CustomEvent('theralink:journal-saved'));
    noticeWriting(text);
    rememberFromText({ text: `${say(selected.title)}\n\n${text.trim()}`, source_type: 'reflection' });
    triggerIntelligenceUpdate();
    guard.allowNavigation();
    toast({ title: say('Moment saved'), description: say('You can find it under Moments in History.') });
    startTransition(() => navigate('/history?tab=moments', { replace: true }));
  };

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      <DesktopShell>
        <header className="border-b border-border/50 bg-background">
          <PageContainer as="div" size="article" insetFromShell className="flex h-14 items-center">
            <SmartBackButton label={say('Back')} ariaLabel={say('Go back')} className="h-9 px-2 text-muted-foreground" />
          </PageContainer>
        </header>
        <PageContainer as="main" size="article" insetFromShell className="py-8">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{say('A note for yourself')}</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-foreground">{say('Capture a moment')}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{say('Save something real from your day. These become part of your personal history, not forgotten journal entries.')}</p>

          <fieldset className="mt-7">
            <legend className="text-sm font-semibold text-foreground">{say('What would you like to capture?')}</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {CAPTURE_TYPES.map((item) => {
                const Icon = item.icon;
                const active = item.id === type;
                return (
                  <button key={item.id} type="button" aria-pressed={active} onClick={() => setType(item.id)} className={cn('flex min-h-14 items-center gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', active ? 'border-primary bg-primary/[0.06]' : 'border-border bg-card hover:border-primary/40')}>
                    <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 flex-1 text-sm font-medium text-foreground">{say(item.title)}</span>
                    {active && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-7">
            <label htmlFor="moment-text" className="text-sm font-semibold text-foreground">{say(selected.prompt)}</label>
            <Textarea id="moment-text" value={text} onChange={(event) => setText(event.target.value.slice(0, 2000))} rows={7} className="mt-3 resize-y text-base leading-7" placeholder={say('Write in your own words…')} />
            <p className="mt-1 text-right text-xs text-muted-foreground">{text.length}/2000</p>
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-foreground">{say('How is your mood right now?')} <span className="font-normal text-muted-foreground">{say('Optional')}</span></legend>
            <div className="mt-3 grid grid-cols-10 gap-1" role="group" aria-label={say('Mood from 1 to 10')}>
              {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
                <button key={value} type="button" aria-pressed={mood === value} aria-label={say('Mood {{value}} out of 10', { value })} onClick={() => setMood((current) => current === value ? null : value)} className={cn('min-h-10 rounded-lg border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', mood === value ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground')}>{value}</button>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>{say('Very hard')}</span><span>{say('Steady')}</span></div>
          </fieldset>

          <Button type="button" onClick={save} disabled={!text.trim() || saving} className="mt-7 min-h-12 w-full rounded-full">
            {saving ? say('Saving…') : say('Save to Moments')} {!saving && <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />}
          </Button>
          <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">{say('Private to you unless you choose to share it with your connected therapist.')}</p>
          <div className="mt-5 flex justify-center"><CrisisSupportLink /></div>
        </PageContainer>
      </DesktopShell>
      <MobileBottomNav />
      <UnsavedChangesDialog guard={guard} whatIsLost={say('this unsaved moment')} />
    </div>
  );
}

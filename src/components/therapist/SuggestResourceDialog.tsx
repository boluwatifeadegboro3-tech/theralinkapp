import { useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { COMPANIONS } from '@/data/companions';

interface SuggestResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  clientName: string;
}

type SuggestionType = 'companion' | 'skill' | 'journal_prompt';

const TOOL_OPTIONS: { id: string; label: string }[] = [
  { id: 'cold-reset', label: 'Cold Reset (2 min)' },
  { id: 'tipp', label: 'TIPP — body-first reset' },
];

const JOURNAL_PROMPTS = [
  "What's been hardest to name this week?",
  'When did you feel most like yourself recently?',
  'What does your body know that your mind hasn\'t caught up to?',
  'What would feel like a kindness to yourself today?',
];

export function SuggestResourceDialog({
  open,
  onOpenChange,
  clientId,
  clientName,
}: SuggestResourceDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [type, setType] = useState<SuggestionType>('companion');
  const [target, setTarget] = useState('');
  const [note, setNote] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setType('companion');
    setTarget('');
    setNote('');
    setCustomPrompt('');
  };

  const handleSubmit = async () => {
    if (!user?.id) return;

    let suggestionTarget = target;
    let title = '';

    if (type === 'companion') {
      const c = COMPANIONS.find((x) => x.id === target);
      if (!c) return;
      title = c.title;
    } else if (type === 'skill') {
      const t = TOOL_OPTIONS.find((x) => x.id === target);
      if (!t) return;
      title = `Try: ${t.label}`;
    } else if (type === 'journal_prompt') {
      const prompt = customPrompt.trim() || target;
      if (!prompt) return;
      suggestionTarget = prompt;
      title = 'A journal prompt for you';
    }

    setSubmitting(true);
    const { error } = await supabase.from('therapist_assignments').insert({
      therapist_id: user.id,
      client_id: clientId,
      assignment_type: type === 'skill' ? 'skill' : type === 'companion' ? 'custom' : 'journal_prompt',
      suggestion_type: type,
      suggestion_target: suggestionTarget,
      title,
      personal_note: note.trim() || null,
      status: 'assigned',
    });
    setSubmitting(false);

    if (error) {
      toast({
        title: 'Could not send suggestion',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Suggestion sent',
      description: `${clientName} will see it on their dashboard.`,
    });
    reset();
    onOpenChange(false);
  };

  const canSubmit = (() => {
    if (submitting) return false;
    if (type === 'journal_prompt') return !!(customPrompt.trim() || target);
    return !!target;
  })();

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Personal suggestion
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            Suggest something for {clientName}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            They'll see this above their dashboard with your note. A short, specific nudge
            tends to land best.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Type of suggestion</Label>
            <Select value={type} onValueChange={(v) => { setType(v as SuggestionType); setTarget(''); setCustomPrompt(''); }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="companion">Companion (a short guided read)</SelectItem>
                <SelectItem value="skill">Skill / body-first tool</SelectItem>
                <SelectItem value="journal_prompt">Journal prompt</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === 'companion' && (
            <div className="space-y-2">
              <Label>Companion</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a companion" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  {COMPANIONS.slice(0, 30).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === 'skill' && (
            <div className="space-y-2">
              <Label>Tool</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a tool" />
                </SelectTrigger>
                <SelectContent>
                  {TOOL_OPTIONS.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === 'journal_prompt' && (
            <div className="space-y-2">
              <Label>Prompt</Label>
              <Select value={target} onValueChange={(v) => { setTarget(v); setCustomPrompt(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder="Pick a starter prompt (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {JOURNAL_PROMPTS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="…or write your own"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value.slice(0, 200))}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label className="flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-primary" />
              Personal note (optional, max 280)
            </Label>
            <Textarea
              placeholder="A short line — what made you think of this for them?"
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 280))}
              rows={3}
            />
            <p className="text-[11px] text-muted-foreground text-right">{note.length} / 280</p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {submitting ? 'Sending…' : 'Send suggestion'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

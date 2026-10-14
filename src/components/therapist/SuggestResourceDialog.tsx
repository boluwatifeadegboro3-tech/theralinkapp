import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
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

interface SuggestResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  clientName: string;
}

type SuggestionType = 'skill' | 'journal_prompt';

export function SuggestResourceDialog({
  open,
  onOpenChange,
  clientId,
  clientName,
}: SuggestResourceDialogProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const TOOL_OPTIONS: { id: string; label: string }[] = [
    { id: 'cold-reset', label: t('suggestResourceDialog.coldReset') },
    { id: 'tipp', label: t('suggestResourceDialog.tipp') },
  ];
  const JOURNAL_PROMPTS = t('suggestResourceDialog.journalPrompts', { returnObjects: true }) as string[];
  const [type, setType] = useState<SuggestionType>('skill');
  const [target, setTarget] = useState('');
  const [note, setNote] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setType('skill');
    setTarget('');
    setNote('');
    setCustomPrompt('');
  };

  const handleSubmit = async () => {
    if (!user?.id) return;

    let suggestionTarget = target;
    let title = '';

    if (type === 'skill') {
      const tool = TOOL_OPTIONS.find((x) => x.id === target);
      if (!tool) return;
      title = t('suggestResourceDialog.tryPrefix', { label: tool.label });
    } else if (type === 'journal_prompt') {
      const prompt = customPrompt.trim() || target;
      if (!prompt) return;
      suggestionTarget = prompt;
      title = t('suggestResourceDialog.journalPromptTitle');
    }

    setSubmitting(true);
    let error: { message: string } | null = null;
    try {
      const result = await supabase.from('therapist_assignments').insert({
        therapist_id: user.id,
        client_id: clientId,
        assignment_type: type === 'skill' ? 'skill' : 'journal_prompt',
        suggestion_type: type,
        suggestion_target: suggestionTarget,
        title,
        personal_note: note.trim() || null,
        status: 'assigned',
      });
      error = result.error;
    } catch (e: any) {
      error = e;
    } finally {
      setSubmitting(false);
    }

    if (error) {
      toast({
        title: t('suggestResourceDialog.errorTitle'),
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: t('suggestResourceDialog.sentTitle'),
      description: t('suggestResourceDialog.sentDesc', { name: clientName }),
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
            <TheralinkMark className="h-4 w-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              {t('suggestResourceDialog.eyebrow')}
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            {t('suggestResourceDialog.title', { name: clientName })}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {t('suggestResourceDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>{t('suggestResourceDialog.typeLabel')}</Label>
            <Select value={type} onValueChange={(v) => { setType(v as SuggestionType); setTarget(''); setCustomPrompt(''); }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="skill">{t('suggestResourceDialog.typeSkill')}</SelectItem>
                <SelectItem value="journal_prompt">{t('suggestResourceDialog.typeJournalPrompt')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === 'skill' && (
            <div className="space-y-2">
              <Label>{t('suggestResourceDialog.toolLabel')}</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder={t('suggestResourceDialog.toolPlaceholder')} />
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
              <Label>{t('suggestResourceDialog.promptLabel')}</Label>
              <Select value={target} onValueChange={(v) => { setTarget(v); setCustomPrompt(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder={t('suggestResourceDialog.promptPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {JOURNAL_PROMPTS.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder={t('suggestResourceDialog.customPromptPlaceholder')}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value.slice(0, 200))}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label className="flex items-center gap-1.5">
              <Heart className="h-3.5 w-3.5 text-primary" />
              {t('suggestResourceDialog.noteLabel')}
            </Label>
            <Textarea
              placeholder={t('suggestResourceDialog.notePlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 280))}
              rows={3}
            />
            <p className="text-[11px] text-muted-foreground text-right">{note.length} / 280</p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>{t('suggestResourceDialog.cancel')}</Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {submitting ? t('suggestResourceDialog.sending') : t('suggestResourceDialog.sendSuggestion')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

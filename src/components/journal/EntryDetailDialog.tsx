import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { Lock, Unlock, Trash2, X } from 'lucide-react';
import type { TFunction } from 'i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { visibleTags } from '@/lib/checkin/tagLabels';
import { cleanAiText } from '@/lib/text/cleanAiText';

export interface JournalEntryRow {
  id: string;
  mood_int: number | null;
  stress_int?: number | null;
  created_at: string;
  reflection_text?: string | null;
  reflection?: string | null;
  feeling_tags?: string[] | null;
  mood_words?: string[] | null;
  body_zones?: string[] | null;
  opening_question?: string | null;
  opening_answer?: string | null;
  one_sentence?: string | null;
  voice_used?: boolean | null;
  time_band?: string | null;
  additional_notes?: any;
  is_shared_with_therapist?: boolean | null;
}

interface Props {
  entry: JournalEntryRow | null;
  open: boolean;
  isCheckin?: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleShare?: (entry: JournalEntryRow) => void;
  onDeleted?: (id: string) => void;
}


function bodyZoneLabels(t: TFunction): Record<string, string> {
  return {
    head: t('entryDetailDialog.bodyZones.head'),
    throat_chest: t('entryDetailDialog.bodyZones.throatChest'),
    stomach: t('entryDetailDialog.bodyZones.stomach'),
    shoulders: t('entryDetailDialog.bodyZones.shoulders'),
    hands: t('entryDetailDialog.bodyZones.hands'),
    legs: t('entryDetailDialog.bodyZones.legs'),
  };
}

function moodLabelForCheckin(m: number | null | undefined, t: TFunction): string {
  if (m == null) return t('entryDetailDialog.logged');
  if (m >= 9) return t('entryDetailDialog.joyful');
  if (m >= 8) return t('entryDetailDialog.calm');
  if (m >= 7) return t('entryDetailDialog.hopeful');
  if (m >= 6) return t('entryDetailDialog.steady');
  if (m === 5) return t('entryDetailDialog.neutral');
  if (m === 4) return t('entryDetailDialog.frustrated');
  if (m === 3) return t('entryDetailDialog.overwhelmed');
  if (m === 2) return t('entryDetailDialog.low');
  return t('entryDetailDialog.heavy');
}

export function EntryDetailDialog({ entry, open, isCheckin = false, onOpenChange, onToggleShare, onDeleted }: Props) {
  const { t } = useTranslation('dashboard');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  if (!entry) return null;
  const date = new Date(entry.created_at);
  const BODY_ZONE_LABELS = bodyZoneLabels(t);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { error } = await supabase.from('check_ins').delete().eq('id', entry.id);
      if (error) throw error;
      toast({ title: t('entryDetailDialog.entryDeletedTitle'), description: t('entryDetailDialog.entryDeletedDesc') });
      onDeleted?.(entry.id);
      setConfirmOpen(false);
      onOpenChange(false);
    } catch (err: any) {
      toast({ title: t('entryDetailDialog.couldNotDeleteTitle'), description: err.message || t('entryDetailDialog.tryAgain'), variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  if (isCheckin) {
    const label = moodLabelForCheckin(entry.mood_int, t);
    const words = visibleTags(t, entry.mood_words?.length ? entry.mood_words : entry.feeling_tags);
    const zones = (entry.body_zones || []).map((zone) => BODY_ZONE_LABELS[zone] || zone.replace(/_/g, ' '));
    const analysis = entry.additional_notes?.analysis;
    const themes: string[] = Array.isArray(analysis?.themes) ? analysis.themes : [];
    return (
      <>
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogContent className="max-w-lg p-0 overflow-y-auto max-h-[88vh]" style={{ background: 'hsl(var(--surface-warm))', border: '1px solid hsl(var(--border))' }}>
            <div className="p-6 pb-5">
              <DialogHeader className="space-y-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-lg text-primary" aria-hidden="true">{typeof entry.mood_int === 'number' ? entry.mood_int : '◦'}</span>
                    <div className="min-w-0">
                      <DialogTitle
                        className="text-xl font-semibold tracking-tight"
                        style={{ fontFamily: "var(--font-display)", color: 'hsl(var(--foreground))' }}
                      >
                        {label}
                      </DialogTitle>
                      <DialogDescription className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
                        {format(date, 'EEEE, d MMMM yyyy · h:mm a')}
                      </DialogDescription>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div
                className="grid grid-cols-2 gap-2 mt-5"
                style={{ gridTemplateColumns: typeof entry.stress_int === 'number' ? '1fr 1fr' : '1fr' }}
              >
                <StatTile value={typeof entry.mood_int === 'number' ? `${entry.mood_int}` : '.'} suffix={typeof entry.mood_int === 'number' ? '/10' : undefined} label={t('entryDetailDialog.mood')} />
                {typeof entry.stress_int === 'number' && (
                  <StatTile value={`${entry.stress_int}`} suffix="/10" label={t('entryDetailDialog.stress')} />
                )}
              </div>

              {words && words.length > 0 && (
                <div className="mt-5">
                  <p
                    className="text-[10px] font-semibold mb-2"
                    style={{ color: 'var(--neutral-caption)', letterSpacing: '0.08em' }}
                  >
                    {t('entryDetailDialog.whatsGoingOn')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {words.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-medium px-2.5 py-1 rounded-full"
                        style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--foreground))' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(zones.length > 0 || entry.voice_used || entry.time_band || themes.length > 0) && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {zones.length > 0 && <DetailTile label={t('entryDetailDialog.body')} value={zones.join(', ')} />}
                  {entry.voice_used && <DetailTile label={t('entryDetailDialog.input')} value={t('entryDetailDialog.voiceRecordingUsed')} />}
                  {entry.time_band && <DetailTile label={t('entryDetailDialog.time')} value={entry.time_band.replace(/_/g, ' ')} />}
                  {themes.length > 0 && <DetailTile label={t('entryDetailDialog.themes')} value={themes.join(', ')} />}
                </div>
              )}

              {(entry.opening_answer || entry.one_sentence) && (
                <div className="mt-5 space-y-3">
                  {entry.opening_answer && (
                    <TextBlock
                      label={entry.opening_question || t('entryDetailDialog.whatWasOnYourMind')}
                      value={entry.opening_answer}
                    />
                  )}
                  {entry.one_sentence && (
                    <TextBlock
                      label={t('entryDetailDialog.yourSentence')}
                      value={entry.one_sentence}
                    />
                  )}
                </div>
              )}

              <div className="mt-5">
                <p
                  className="text-[10px] font-semibold mb-2"
                  style={{ color: 'var(--neutral-caption)', letterSpacing: '0.08em' }}
                >
                  {t('entryDetailDialog.yourNote')}
                </p>
                <div
                  className="rounded-xl p-3.5 text-sm leading-relaxed"
                  style={{
                    background: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--foreground))',
                    whiteSpace: 'pre-wrap',
                    minHeight: 60,
                  }}
                >
                  {cleanAiText(entry.reflection || entry.reflection_text) || <span className="italic" style={{ color: 'var(--neutral-caption)' }}>{t('entryDetailDialog.noNote')}</span>}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t" style={{ borderColor: 'hsl(var(--border))' }}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="text-xs">{t('entryDetailDialog.deleteEntry')}</span>
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('entryDetailDialog.deleteThisEntry')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('entryDetailDialog.deleteConfirmBody')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>{t('entryDetailDialog.cancel')}</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => { e.preventDefault(); handleDelete(); }}
                disabled={deleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleting ? t('entryDetailDialog.deleting') : t('entryDetailDialog.delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-medium">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-base text-primary" aria-hidden="true">{typeof entry.mood_int === 'number' ? entry.mood_int : '◦'}</span>
              <span>{format(date, 'EEEE, MMMM d, yyyy')}</span>
            </DialogTitle>
            <DialogDescription>{format(date, 'h:mm a')}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted-foreground">
                {t('entryDetailDialog.mood')} <span className="text-foreground font-medium">{typeof entry.mood_int === 'number' ? `${entry.mood_int}/10` : '.'}</span>
              </span>
              {typeof entry.stress_int === 'number' && (
                <span className="text-muted-foreground">
                  {t('entryDetailDialog.stress')} <span className="text-foreground font-medium">{entry.stress_int}/10</span>
                </span>
              )}
            </div>

            {visibleTags(t, entry.feeling_tags).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {visibleTags(t, entry.feeling_tags).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}

            {entry.reflection_text ? (
              <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                {cleanAiText(entry.reflection_text)}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">{t('entryDetailDialog.noWrittenReflection')}</p>
            )}

            {onToggleShare && (
              <div className="pt-2 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 gap-1.5"
                  onClick={() => onToggleShare(entry)}
                >
                  {entry.is_shared_with_therapist ? (
                    <>
                      <Unlock className="h-3.5 w-3.5 text-primary" />
                      <span className="text-xs text-primary">{t('entryDetailDialog.sharedWithTherapist')}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{t('entryDetailDialog.privateShareToggle')}</span>
                    </>
                  )}
                </Button>
              </div>
            )}

            <div className="pt-2 border-t border-border flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="text-xs">{t('entryDetailDialog.deleteEntry')}</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('entryDetailDialog.deleteThisEntry')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('entryDetailDialog.deleteConfirmBody')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t('entryDetailDialog.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleDelete(); }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? t('entryDetailDialog.deleting') : t('entryDetailDialog.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function StatTile({ value, suffix, label }: { value: string; suffix?: string; label: string }) {
  return (
    <div
      className="rounded-xl px-3 py-3 text-center"
      style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
    >
      <div className="leading-none" style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 600, color: 'hsl(var(--foreground))', letterSpacing: '-0.01em' }}>
        {value}
        {suffix && <span className="text-sm font-normal align-baseline" style={{ color: 'var(--neutral-caption)' }}>{suffix}</span>}
      </div>
      <div className="text-[10px] font-semibold mt-1.5" style={{ color: 'var(--neutral-caption)', letterSpacing: '0.08em' }}>
        {label.toUpperCase()}
      </div>
    </div>
  );
}

function DetailTile({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-xl px-3 py-3"
      style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
    >
      <div className="text-[10px] font-semibold mb-1" style={{ color: 'var(--neutral-caption)', letterSpacing: '0.08em' }}>
        {label.toUpperCase()}
      </div>
      <div className="text-sm capitalize" style={{ color: 'hsl(var(--foreground))', lineHeight: 1.4 }}>
        {value}
      </div>
    </div>
  );
}

function TextBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p
        className="text-[10px] font-semibold mb-2"
        style={{ color: 'var(--neutral-caption)', letterSpacing: '0.08em' }}
      >
        {label.toUpperCase()}
      </p>
      <div
        className="rounded-xl p-3.5 text-sm leading-relaxed"
        style={{
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          color: 'hsl(var(--foreground))',
          whiteSpace: 'pre-wrap',
        }}
      >
        {value}
      </div>
    </div>
  );
}

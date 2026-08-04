import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus, Brain, MessageCircle, Video, ChevronRight, MoreVertical, UserX, Pencil, Check, X, StickyNote, Loader2, ClipboardList } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { formatDistanceToNow, format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Client } from './types';
import type { EngagementLevel } from './engagementUtils';

type QuickNoteType = 'follow-up' | 'check-in' | 'observation';

interface ClientCardProps {
  client: Client;
  therapistId?: string;
  onChat?: (client: { therapistClientId: string; name: string }) => void;
  onVideo?: (client: { therapistClientId: string; name: string }) => void;
  onGeneratePrep?: (clientId: string) => void;
  onRemoveClient?: (clientUserId: string) => void;
  onNameChange?: (clientUserId: string, newName: string) => void;
  onViewDetail?: (client: Client) => void;
  onAssignExercise?: (clientUserId: string) => void;
}

// The client list is for viewing, adding and removing clients only.
// Clinical actions (chat, video, notes, prep) live in the Workspace view.
export const ClientCard = memo(function ClientCard({
  client, onRemoveClient, onNameChange, onViewDetail, onAssignExercise
}: ClientCardProps) {

  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [displayName, setDisplayName] = useState<string | null>(null);

  // Quick note state
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [quickNoteType, setQuickNoteType] = useState<QuickNoteType>('follow-up');
  const [savingNote, setSavingNote] = useState(false);

  const clientName = displayName ?? client.profile.nickname ?? 'Client';
  const therapistClientId = client.therapistClientId || client.id;
  const isExternal = !!client.is_external;

  const moodDotClass = !client.lastCheckIn
    ? 'bg-muted'
    : client.lastCheckIn.mood_int >= 7
    ? 'bg-[hsl(var(--success,142_70%_45%))]'
    : client.lastCheckIn.mood_int >= 4
    ? 'bg-[hsl(var(--warning,38_92%_50%))]'
    : 'bg-destructive';

  const lastCheckInRelative = client.lastCheckIn
    ? formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })
    : null;

  const hasHighRisk = client.hasRiskFlag;

  const engagementLevel = client.engagementLevel as EngagementLevel | undefined;
  const engagementConfig: Record<EngagementLevel, { label: string; className: string }> = {
    high:   { label: t('clients.engagementHigh'),   className: 'bg-[hsl(142_70%_45%/0.12)] text-[hsl(142_70%_30%)] border-[hsl(142_70%_45%/0.3)] dark:text-[hsl(142_60%_55%)]' },
    medium: { label: t('clients.engagementMedium'), className: 'bg-[hsl(38_92%_50%/0.12)] text-[hsl(38_70%_35%)] border-[hsl(38_92%_50%/0.3)] dark:text-[hsl(38_80%_60%)]' },
    low:    { label: t('clients.engagementLow'),    className: 'bg-[hsl(var(--destructive)/0.08)] text-[hsl(var(--destructive))] border-[hsl(var(--destructive)/0.25)]' },
  };

  const startEditing = () => {
    setNameInput(clientName);
    setEditingName(true);
  };

  const cancelEditing = () => {
    setEditingName(false);
    setNameInput('');
  };

  const saveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setSavingName(true);
    try {
      const { data: current } = await supabase
        .from('therapist_clients')
        .select('settings')
        .eq('id', therapistClientId)
        .single();
      const existingSettings = (current?.settings && typeof current.settings === 'object' && !Array.isArray(current.settings))
        ? (current.settings as Record<string, unknown>)
        : {};
      const { error } = await supabase
        .from('therapist_clients')
        .update({ settings: { ...existingSettings, custom_label: trimmed } as any })
        .eq('id', therapistClientId);
      if (error) throw error;
      setDisplayName(trimmed);
      onNameChange?.(client.client_user_id, trimmed);
      toast({ title: t('clients.saveName'), description: trimmed });
    } catch {
      toast({ title: t('clients.saveNameError'), description: t('clients.saveNameErrorDesc'), variant: 'destructive' });
    } finally {
      setSavingName(false);
      setEditingName(false);
    }
  };

  const saveQuickNote = async () => {
    const trimmed = quickNoteText.trim().slice(0, 500);
    if (!trimmed) return;
    setSavingNote(true);
    try {
      const { error } = await supabase.from('therapist_session_notes').insert({
        therapist_id: therapistId,
        client_id: client.client_user_id,
        note_type: quickNoteType,
        session_date: format(new Date(), 'yyyy-MM-dd'),
        note_content: trimmed,
      });
      if (error) throw error;
      toast({ title: t('clients.quickNoteSaved'), description: clientName });
      setQuickNoteText('');
      setQuickNoteType('follow-up');
      setQuickNoteOpen(false);
    } catch {
      toast({ title: t('clients.saveNameError'), description: t('clients.saveNameErrorDesc'), variant: 'destructive' });
    } finally {
      setSavingNote(false);
    }
  };

  const noteTypeOptions: { key: QuickNoteType; label: string }[] = [
    { key: 'follow-up', label: t('clients.quickNoteTypeFollowUp') },
    { key: 'observation', label: t('clients.quickNoteTypeObservation') },
    { key: 'check-in', label: t('clients.quickNoteTypeCheckIn') },
  ];

  return (
    <>
      <Card className={`hover:border-primary/30 transition-colors ${hasHighRisk ? 'border-destructive/40 bg-destructive/5' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              {/* Mood dot */}
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-lg font-semibold text-primary">
                    {clientName[0].toUpperCase()}
                  </span>
                </div>
                <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-card ${moodDotClass}`} />
              </div>

              <div className="min-w-0 group">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {editingName ? (
                    <div className="flex items-center gap-1">
                      <Input
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveName();
                          if (e.key === 'Escape') cancelEditing();
                        }}
                        className="h-7 text-sm w-36 px-2"
                        autoFocus
                        placeholder={t('clients.customNamePlaceholder')}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-primary"
                        onClick={saveName}
                        disabled={savingName}
                        title={t('clients.saveName')}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground"
                        onClick={cancelEditing}
                        title={t('clients.cancel')}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <p className="font-medium truncate">{clientName}</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={startEditing}
                        title={t('clients.editName')}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                    </>
                  )}
                  {hasHighRisk && (
<Badge variant="destructive" className="text-[10px] px-1.5 py-0 shrink-0">{t('clients.riskFlag')}</Badge>
                  )}
                  {isExternal && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">External</Badge>
                  )}
                  {engagementLevel && client.status === 'active' && !isExternal && (
                    <span
                      className={`inline-flex items-center text-[10px] font-semibold px-1.5 py-0 rounded-full border shrink-0 ${engagementConfig[engagementLevel].className}`}
                      title={t('clients.engagementTitle')}
                    >
                      {engagementConfig[engagementLevel].label}
                    </span>
                  )}
                </div>
                <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                  {client.lastCheckIn && (
                    <span className="flex items-center gap-1">
                      {client.moodTrend === 'up' && <TrendingUp className="h-3 w-3 text-[hsl(var(--success,142_70%_45%))]" />}
                      {client.moodTrend === 'down' && <TrendingDown className="h-3 w-3 text-destructive" />}
                      {client.moodTrend === 'stable' && <Minus className="h-3 w-3" />}
                      {t('insights.mood')} {client.lastCheckIn.mood_int}/10
                    </span>
                  )}
                  {client.pendingAssignments !== undefined && client.pendingAssignments > 0 && (
                    <span>{client.pendingAssignments} {t('assignments.pending')}</span>
                  )}
                  {lastCheckInRelative && (
                    <span className="hidden sm:inline">{t('clients.checkedIn', { time: lastCheckInRelative })}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 group">
                  {!client.is_external && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 relative"
                      onClick={() => onChat({ therapistClientId, name: clientName })}
                      title={t('clients.chat')}
                    >
                      <MessageCircle className="h-4 w-4" />
                      {(client.unreadMessages ?? 0) > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center leading-none">
                          {client.unreadMessages! > 9 ? '9+' : client.unreadMessages}
                        </span>
                      )}
                    </Button>
                  )}
                  {!client.is_external && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onVideo({ therapistClientId, name: clientName })}
                      title={t('clients.scheduleVideo')}
                    >
                      <Video className="h-4 w-4" />
                    </Button>
                  )}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={() => onGeneratePrep(client.client_user_id || client.external_client_id || client.id)}
              >
                <Brain className="h-3.5 w-3.5 mr-1" />
                {t('clients.prep')}
              </Button>

            {/* Quick Note button. hidden on mobile, shown sm+ */}
              <Popover open={quickNoteOpen} onOpenChange={setQuickNoteOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground hidden sm:flex"
                    title={t('clients.quickNote')}
                  >
                    <StickyNote className="h-3.5 w-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-3" align="end">
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold">{t('clients.quickNote')}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{clientName} · {format(new Date(), 'MMM d')}</p>
                    </div>

                    {/* Note type selector */}
                    <div className="flex gap-1">
                      {noteTypeOptions.map(opt => (
                        <button
                          key={opt.key}
                          onClick={() => setQuickNoteType(opt.key)}
                          className={`flex-1 text-[11px] py-1 px-1.5 rounded border transition-colors ${
                            quickNoteType === opt.key
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background text-muted-foreground border-border hover:border-primary/40'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <Textarea
                      placeholder={t('clients.quickNotePlaceholder')}
                      value={quickNoteText}
                      onChange={(e) => setQuickNoteText(e.target.value.slice(0, 500))}
                      className="min-h-[90px] text-sm resize-none"
                      autoFocus
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground">{quickNoteText.length}/500</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => { setQuickNoteOpen(false); setQuickNoteText(''); }}
                        >
                          {t('clients.cancel')}
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 text-xs"
                          onClick={saveQuickNote}
                          disabled={savingNote || !quickNoteText.trim()}
                        >
                          {savingNote && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                          {t('clients.quickNoteSave')}
                        </Button>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hidden sm:flex"
                onClick={startEditing}
                title={t('clients.editName')}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={() => onViewDetail ? onViewDetail(client) : undefined}
                asChild={!onViewDetail}
              >
                {onViewDetail ? (
                  <>
                    {t('clients.view')}
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </>
                ) : (
                  <Link to={`/therapist/client/${client.client_user_id || client.external_client_id || ''}`}>
                    {t('clients.view')}
                    <ChevronRight className="h-3.5 w-3.5 ml-1" />
                  </Link>
                )}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {/* Mobile-only items */}
                  <DropdownMenuItem className="sm:hidden" onClick={() => setQuickNoteOpen(true)}>
                    <StickyNote className="h-4 w-4 mr-2" />
                    {t('clients.quickNote')}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="sm:hidden" onClick={startEditing}>
                    <Pencil className="h-4 w-4 mr-2" />
                    {t('clients.editName')}
                  </DropdownMenuItem>
                  {onAssignExercise && !isExternal && (
                    <DropdownMenuItem onClick={() => onAssignExercise(client.client_user_id)}>
                      <ClipboardList className="h-4 w-4 mr-2" />
                      Assign exercise
                    </DropdownMenuItem>
                  )}
                  {onRemoveClient && (
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setRemoveDialogOpen(true)}
                    >
                      <UserX className="h-4 w-4 mr-2" />
                      {t('clients.removeClient')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>

              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('clients.removeConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('clients.removeConfirmDesc', { name: clientName })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('clients.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onRemoveClient?.(therapistClientId);
                setRemoveDialogOpen(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('clients.removeClient')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});

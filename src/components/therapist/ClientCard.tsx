import { clientPagePath } from '@/lib/clientPagePath';
import { BrandLoader } from '@/components/BrandLoader';
import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus, PanelsTopLeft, MessageCircle, Video, ChevronRight, MoreHorizontal, UserX, Pencil, Check, X, StickyNote, ClipboardList } from 'lucide-react';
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
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Client } from './types';
import { saveClientPrivateDetails } from '@/lib/clientPrivateDetails';
import { needsYouLine, nextSessionLine, type NeedsYouReason } from '@/lib/needsYou';
import { useSay } from '@/i18n/plain';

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
  /** Why they need the therapist, shown in place of the next session. */
  reason?: NeedsYouReason | null;
}

// The client list is for viewing, adding and removing clients only.
// Clinical actions (chat, video, notes, prep) live in the Workspace view —
// onGeneratePrep is a shortcut that jumps straight there.
export const ClientCard = memo(function ClientCard({
  client, onRemoveClient, onNameChange, onViewDetail, onAssignExercise, onGeneratePrep, reason
}: ClientCardProps) {
  const say = useSay();

  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [displayName, setDisplayName] = useState<string | null>(null);


  const clientName = displayName ?? client.profile.nickname ?? t('clients.clientFallback');
  const therapistClientId = client.therapistClientId || client.id;
  const isExternal = !!client.is_external;

  const hasHighRisk = client.hasRiskFlag;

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
      const { error } = await saveClientPrivateDetails(therapistClientId, { custom_label: trimmed });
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


  return (
    <>
      <div>
        <div
          className="cursor-pointer py-3.5"
          onClick={(e) => {
            // The whole row opens the client; buttons and the name editor inside keep their own clicks.
            if ((e.target as HTMLElement).closest('button, a, input, [role="menuitem"]')) return;
            onViewDetail?.(client);
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <span className="text-lg font-semibold text-primary">
                    {clientName[0].toUpperCase()}
                  </span>
                </div>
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
                      <p className="truncate text-base font-semibold">{clientName}</p>
                      {(() => {
                        const c = client as unknown as { settings?: { invited_by_client?: boolean }; connected_at?: string | null };
                        const recent = c.connected_at && Date.now() - new Date(c.connected_at).getTime() < 14 * 864e5;
                        return c.settings?.invited_by_client && recent ? (
                          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">{say('New: invited you')}</span>
                        ) : null;
                      })()}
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
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">{t('clients.external')}</Badge>
                  )}
                </div>
                <div>
                <p className={`mt-0.5 text-sm ${reason?.kind === 'safety' ? 'font-semibold text-destructive' : 'text-muted-foreground'}`}>
                  {reason
                    ? needsYouLine(reason, say, t('clientTriageList.tagSafety', 'Safety flag'))
                    : nextSessionLine(client.nextSessionAt, say) ?? t('clients.connected', 'Connected')}
                </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 group">

              {!onViewDetail && (
                <Link to={clientPagePath(client.client_user_id || client.external_client_id || '')} aria-label={t('clients.openClientAria', 'Open {{name}}', { name: clientName })} className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </Link>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label={t('clients.moreActionsAria')}>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onGeneratePrep && !isExternal && (
                    <DropdownMenuItem onClick={() => onGeneratePrep(client.client_user_id)}>
                      <PanelsTopLeft className="h-4 w-4 mr-2" />
                      {t('clients.openWorkspace', 'Open workspace')}
                    </DropdownMenuItem>
                  )}
                  {/* Mobile-only items */}
                  <DropdownMenuItem className="sm:hidden" onClick={startEditing}>
                    <Pencil className="h-4 w-4 mr-2" />
                    {t('clients.editName')}
                  </DropdownMenuItem>
                  {onAssignExercise && !isExternal && (
                    <DropdownMenuItem onClick={() => onAssignExercise(client.client_user_id)}>
                      <ClipboardList className="h-4 w-4 mr-2" />
                      {t('clients.assignExercise')}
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
        </div>
      </div>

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

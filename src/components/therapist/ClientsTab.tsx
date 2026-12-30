import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus, Search, X, ChevronDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ClientCard } from './ClientCard';
import { PendingClientCard } from './PendingClientCard';
import { PendingInvitationCard, type PendingInvitationRow } from './PendingInvitationCard';
import { ClientDetailPanel } from './ClientDetailPanel';
import { AddClientsCard } from './AddClientsCard';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import clientsPhoto from '@/assets/focus-stones.webp';
import { PastSafetyRecords } from './safety/PastSafetyRecords';
import { ImportClientsDialog } from './ImportClientsDialog';
import { riseIn } from '@/lib/motion';
import { needsYouReason, peopleWhoNeedYou } from '@/lib/needsYou';
import { useSay } from '@/i18n/plain';
import type { Client } from './types';


interface ClientsTabProps {
  /** Places left on the plan for the import dialog; null when unlimited. */
  clientsRemaining?: number | null;
  onUpgrade?: () => void;
  activeClients: Client[];
  pendingClients: Client[];
  pendingInvitations?: PendingInvitationRow[];
  therapistId: string;
  onInviteClick: () => void;
  onChat: (client: { therapistClientId: string; name: string }) => void;
  onVideo: (client: { therapistClientId: string; name: string }) => void;
  onRemoveClient?: (clientUserId: string) => void;
  onNameChange?: (clientUserId: string, newName: string) => void;
  onAssignExercise?: (clientUserId: string) => void;

  onRefresh?: () => void;
  // Session prep now lives in the Workspace view, not inline here.
  onOpenPrepInWorkspace: (clientId: string) => void;
  /** Opens the person's client page. */
  onOpenClient?: (clientUserId: string) => void;
  initialClientId?: string | null;
  onInitialClientConsumed?: () => void;
}

export function ClientsTab({
  activeClients,
  pendingClients,
  pendingInvitations: invitations = [],
  therapistId,
  onInviteClick,
  onChat,
  onVideo,
  onRemoveClient,
  onNameChange,
  onAssignExercise,
  onRefresh,
  clientsRemaining,
  onUpgrade,

  onOpenPrepInWorkspace,
  onOpenClient,
  initialClientId,
  onInitialClientConsumed,
}: ClientsTabProps) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  // An invitation someone has answered is no longer waiting for a response.
  const pendingInvitations = invitations.filter((i) => i.status !== 'accepted' && i.status !== 'cancelled');
  const reduceMotion = useReducedMotion();
  const [search, setSearch] = useState('');
  const [needsYouOnly, setNeedsYouOnly] = useState(false);
  const [detailClient, setDetailClient] = useState<Client | null>(null);
  const [invitesOpen, setInvitesOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpenState, setImportOpenState] = useState(false);
  // The setup steps link here with ?import=1: the link itself opens the
  // import window, and closing it removes the marker so it opens only once.
  const [importParams, setImportParams] = useSearchParams();
  const wantsImport = importParams.get('import') === '1';
  const importOpen = importOpenState || wantsImport;
  const setImportOpen = (open: boolean) => {
    setImportOpenState(open);
    if (!open && wantsImport) {
      setImportParams((prev) => { const next = new URLSearchParams(prev); next.delete('import'); return next; }, { replace: true });
    }
  };

  useEffect(() => {
    if (!initialClientId) return;
    const selected = activeClients.find(client => client.client_user_id === initialClientId || client.id === initialClientId);
    if (!selected) return;
    if (onOpenClient) { onOpenClient(selected.client_user_id); onInitialClientConsumed?.(); return; }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opens a client once from a one-shot deep link, then tells the parent it was consumed
    setDetailClient(selected);
    onInitialClientConsumed?.();
  }, [initialClientId, activeClients, onInitialClientConsumed, onOpenClient]);

  const handlePrepClick = (client: Client) => {
    onOpenPrepInWorkspace(client.client_user_id);
  };

  const handleViewDetail = (client: Client) => {
    // One page per person: their client page, not a second panel here.
    if (onOpenClient) { onOpenClient(client.client_user_id); return; }
    setDetailClient(client);
  };

  // Safety flags first, then whoever is seen soonest, then by name.
  const shown = useMemo(() => {
    const time = (c: Client) => (c.nextSessionAt ? new Date(c.nextSessionAt).getTime() : Infinity);
    const wanted = search.trim().toLowerCase();
    const list = needsYouOnly
      ? peopleWhoNeedYou(activeClients).map((p) => p.client)
      : [...activeClients].sort((a, b) =>
          Number(!!b.hasRiskFlag) - Number(!!a.hasRiskFlag)
          || (time(a) === time(b) ? 0 : time(a) - time(b))
          || (a.profile.nickname || '').localeCompare(b.profile.nickname || ''));
    return list.filter((c) => !wanted || (c.profile.nickname || '').toLowerCase().includes(wanted));
  }, [activeClients, search, needsYouOnly]);
  const needsYouCount = activeClients.filter((c) => needsYouReason(c)).length;

  // Pending invitations/direct-invites strip — shown regardless of whether
  // the therapist already has active clients. Previously this only rendered
  // inside the "zero clients at all" empty state, so a pending invite became
  // invisible the moment a therapist had one active client.
  const pendingStrip = (pendingInvitations.length > 0 || pendingClients.length > 0) && (
    <Collapsible
      open={invitesOpen}
      onOpenChange={setInvitesOpen}
      className="rounded-xl border border-border bg-muted/30 overflow-hidden"
    >
      <CollapsibleTrigger asChild>
        <button
          type="button"
          aria-expanded={invitesOpen}
          className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-muted/50 transition-colors"
        >
          <span className="text-sm text-muted-foreground">
            {t('clientsTab.pendingInvitationsCount', { count: pendingInvitations.length + pendingClients.length })}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${invitesOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="p-3 pt-0 space-y-2">
          {pendingInvitations.map((inv) => (
            <PendingInvitationCard key={inv.id} invitation={inv} onChanged={onRefresh} />
          ))}
          {pendingClients.map((client) => (
            <PendingClientCard key={client.id} client={client} onCancelled={onRefresh} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );

  // If a client is selected, show inline detail panel instead of the list.
  // Both branches below are rendered through the same AnimatePresence at the
  // bottom of this component so switching between them transitions instead
  // of swapping instantly.
  let content: React.ReactNode;

  if (detailClient) {
    content = (
      <ClientDetailPanel
        client={detailClient}
        onBack={() => setDetailClient(null)}
      />
    );
  } else if (activeClients.length === 0 && pendingClients.length === 0 && pendingInvitations.length === 0) {
    content = (
      <div className="space-y-4">
        <PhotoHeader
          image={clientsPhoto}
          title={t('clientsTab.headerTitle')}
          subtitle={t('clientsTab.noClientsYet', 'No clients yet')}
        />
        {pendingStrip}
        <AddClientsCard onInviteByEmail={onInviteClick} onImport={() => setImportOpen(true)} />
      </div>
    );
  } else {
    content = (
    <div className="space-y-4">
      <PhotoHeader
        image={clientsPhoto}
        title={t('clientsTab.headerTitle')}
        subtitle={t('clientsTab.headerSummary', '{{count}} active', { count: activeClients.length })}
        corner={
          <button type="button" aria-expanded={addOpen} onClick={() => setAddOpen((v) => !v)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-forest px-4 text-sm font-semibold text-forest-foreground">
            <Plus className="h-4 w-4" aria-hidden="true" /> {t('clientsTab.addShort', 'Add')}
          </button>
        }
      />
      {addOpen && <AddClientsCard onInviteByEmail={onInviteClick} onImport={() => setImportOpen(true)} />}
      {pendingStrip}

      {/* Search + filters */}
      {activeClients.length > 0 && (
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9 pr-8"
              placeholder={t('clients.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setSearch('')}
                aria-label={t('clients.clearSearchAria')}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            {[{ on: false, label: t('clients.filterAll'), n: activeClients.length }, { on: true, label: say('Needs you'), n: needsYouCount }].map((f) => (
              <button
                key={String(f.on)}
                type="button"
                onClick={() => setNeedsYouOnly(f.on)}
                aria-pressed={needsYouOnly === f.on}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
                  needsYouOnly === f.on ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:bg-muted/40'
                }`}
              >
                {f.label}{f.n > 0 && ` · ${f.n}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* No results */}
      {activeClients.length > 0 && shown.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground text-sm">
            {needsYouOnly && !search ? say('Nothing needs you right now.') : t('clients.noSearchResults')}
          </CardContent>
        </Card>
      )}

      {shown.length > 0 && (
        <section aria-labelledby="clients-list-heading">
          <h2 id="clients-list-heading" className="sr-only">{t('stats.activeClients')}</h2>
          <div className="divide-y divide-border/60 rounded-3xl border border-card-border bg-card px-4">
            {shown.map((client) => (
              <ClientCard
                key={client.id}
                client={client}
                reason={needsYouOnly || client.hasRiskFlag ? needsYouReason(client) : null}
                therapistId={therapistId}
                onChat={onChat}
                onVideo={onVideo}
                onGeneratePrep={() => handlePrepClick(client)}
                onRemoveClient={onRemoveClient}
                onNameChange={onNameChange}
                onAssignExercise={onAssignExercise}
                onViewDetail={() => handleViewDetail(client)}
              />
            ))}
          </div>
        </section>
      )}

      <PastSafetyRecords activeConnectionIds={activeClients.map((c) => c.therapistClientId ?? c.id)} />
    </div>
    );
  }

  return (
    <>
    <ImportClientsDialog open={importOpen} onOpenChange={setImportOpen} onImported={() => onRefresh?.()} clientsRemaining={clientsRemaining} onUpgrade={onUpgrade} />
    <AnimatePresence mode="wait">
      <motion.div
        key={detailClient ? 'detail' : 'list'}
        initial={reduceMotion ? false : riseIn.initial}
        animate={riseIn.animate}
        exit={reduceMotion ? undefined : riseIn.exit}
        transition={reduceMotion ? { duration: 0 } : riseIn.transition}
      >
        {content}
      </motion.div>
    </AnimatePresence>
    </>
  );
}

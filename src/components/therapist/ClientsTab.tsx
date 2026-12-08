import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Users, UserPlus, Upload, AlertTriangle, Search, X, TrendingUp, TrendingDown, Minus, UserX, ChevronDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ClientCard } from './ClientCard';
import { RiskFlagClientCard } from './RiskFlagClientCard';
import { PendingClientCard } from './PendingClientCard';
import { PendingInvitationCard, type PendingInvitationRow } from './PendingInvitationCard';
import { ClientDetailPanel } from './ClientDetailPanel';
import { TherapistInviteLinkCard } from './TherapistInviteLinkCard';
import { ImportClientsDialog } from './ImportClientsDialog';
import { riseIn } from '@/lib/motion';
import type { Client } from './types';

export type MoodFilter = 'all' | 'risk' | 'up' | 'down' | 'stable' | 'low-engagement';
export type ClientSortOption = 'last-active' | 'risk' | 'name';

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
  // One-shot: a mood/engagement filter to land on (e.g. from CaseloadHealth's
  // disengaged segment on Insights), applied once and then consumed —
  // mirrors the workspaceInitialTab/onInitialTabConsumed pattern used for
  // Workspace deep-links elsewhere in the console.
  initialMoodFilter?: MoodFilter | null;
  initialClientId?: string | null;
  onInitialClientConsumed?: () => void;
  onInitialMoodFilterConsumed?: () => void;
}

export function ClientsTab({
  activeClients,
  pendingClients,
  pendingInvitations = [],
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
  initialMoodFilter,
  initialClientId,
  onInitialClientConsumed,
  onInitialMoodFilterConsumed,
}: ClientsTabProps) {
  const { t } = useTranslation('therapist');
  const reduceMotion = useReducedMotion();
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');
  const [sortBy, setSortBy] = useState<ClientSortOption>('last-active');
  const [detailClient, setDetailClient] = useState<Client | null>(null);
  const [invitesOpen, setInvitesOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  useEffect(() => {
    if (!initialClientId) return;
    const selected = activeClients.find(client => client.client_user_id === initialClientId || client.id === initialClientId);
    if (!selected) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opens a client once from a one-shot deep link, then tells the parent it was consumed
    setDetailClient(selected);
    onInitialClientConsumed?.();
  }, [initialClientId, activeClients, onInitialClientConsumed]);

  useEffect(() => {
    if (initialMoodFilter) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing the active filter from a one-shot prop handed down from Therapist.tsx (CaseloadHealth's disengaged click), paired with the consumed-callback below; not computable during render
      setMoodFilter(initialMoodFilter);
      onInitialMoodFilterConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot consume on arrival, same pattern as workspaceInitialTab; must not re-fire on onInitialMoodFilterConsumed identity changes
  }, [initialMoodFilter]);

  const handlePrepClick = (client: Client) => {
    onOpenPrepInWorkspace(client.client_user_id);
  };

  const handleViewDetail = (client: Client) => {
    setDetailClient(client);
  };

  // "Last active" mirrors what ClientCard itself surfaces ("Checked in X ago"):
  // the most recent check-in, falling back to when the connection was made or
  // invited for clients who have never checked in (never-checked-in clients
  // sort to the bottom rather than floating to the top with timestamp 0).
  const lastActiveTime = (c: Client): number => {
    const iso = c.lastCheckIn?.created_at || c.connected_at || c.invited_at;
    return iso ? new Date(iso).getTime() : 0;
  };

  const filteredActive = useMemo(() => {
    const filtered = activeClients.filter(c => {
      const name = c.profile.nickname || '';
      const matchesSearch = !search || name.toLowerCase().includes(search.toLowerCase());
      const matchesMood =
        moodFilter === 'all' ? true :
        moodFilter === 'risk' ? !!c.hasRiskFlag :
        moodFilter === 'up' ? c.moodTrend === 'up' :
        moodFilter === 'down' ? c.moodTrend === 'down' :
        moodFilter === 'low-engagement' ? c.engagementLevel === 'low' :
        c.moodTrend === 'stable';
      return matchesSearch && matchesMood;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === 'name') {
        return (a.profile.nickname || '').localeCompare(b.profile.nickname || '');
      }
      if (sortBy === 'risk') {
        if (!!a.hasRiskFlag !== !!b.hasRiskFlag) return a.hasRiskFlag ? -1 : 1;
        return (a.profile.nickname || '').localeCompare(b.profile.nickname || '');
      }
      // 'last-active': most recent first
      return lastActiveTime(b) - lastActiveTime(a);
    });
    return sorted;
  }, [activeClients, search, moodFilter, sortBy]);

  const riskFlagClients = filteredActive.filter(c => c.hasRiskFlag);
  const normalClients = filteredActive.filter(c => !c.hasRiskFlag);

  const moodFilters: { key: MoodFilter; label: string; icon?: React.ReactNode }[] = [
    { key: 'all', label: t('clients.filterAll') },
    { key: 'risk', label: t('clients.filterRisk'), icon: <AlertTriangle className="h-3 w-3" /> },
    { key: 'up', label: t('clients.filterUp'), icon: <TrendingUp className="h-3 w-3" /> },
    { key: 'down', label: t('clients.filterDown'), icon: <TrendingDown className="h-3 w-3" /> },
    { key: 'stable', label: t('clients.filterStable'), icon: <Minus className="h-3 w-3" /> },
    { key: 'low-engagement', label: t('clients.filterLowEngagement'), icon: <UserX className="h-3 w-3" /> },
  ];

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
        <TherapistInviteLinkCard />

        {/* Pending invitations live in one quiet, foldable strip so the client
            list stays a list of actual clients. */}
        {pendingStrip}
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t('clientsTab.emptyTitle')}</h3>
            <p className="text-muted-foreground mb-4">
              {t('clientsTab.emptyBody')}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4 mr-2" aria-hidden="true" />
              Import clients
            </Button>
            <Button onClick={onInviteClick}>
              <UserPlus className="h-4 w-4 mr-2" />
              {t('clients.inviteClient')}
            </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  } else {
    content = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">{t('clientsTab.headerTitle')}</h2>
        <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setImportOpen(true)}>
          <Upload className="h-4 w-4 mr-2" aria-hidden="true" />
          Import clients
        </Button>
        <Button size="sm" onClick={onInviteClick}>
          <UserPlus className="h-4 w-4 mr-2" />
          {t('clientsTab.inviteButton')}
        </Button>
        </div>
      </div>
      <TherapistInviteLinkCard />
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
          <div className="flex items-center gap-2">
            <div className="relative -mx-1 flex-1 min-w-0">
              <div className="flex gap-1.5 overflow-x-auto scrollbar-hide px-1 pb-0.5">
                {moodFilters.map(f => (
                  <button
                    key={f.key}
                    onClick={() => setMoodFilter(f.key)}
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      moodFilter === f.key
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'
                    }`}
                  >
                    {f.icon}
                    {f.label}
                    {f.key !== 'all' && (
                      <span className="opacity-70">
                        ({f.key === 'risk' ? activeClients.filter(c => c.hasRiskFlag).length
                          : f.key === 'up' ? activeClients.filter(c => c.moodTrend === 'up').length
                          : f.key === 'down' ? activeClients.filter(c => c.moodTrend === 'down').length
                          : f.key === 'low-engagement' ? activeClients.filter(c => c.engagementLevel === 'low').length
                          : activeClients.filter(c => c.moodTrend === 'stable').length})
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-background to-transparent sm:hidden" />
            </div>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as ClientSortOption)}>
              <SelectTrigger className="h-8 w-[150px] shrink-0 text-xs" aria-label={t('clients.sortAria')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last-active">{t('clients.sortLastActive')}</SelectItem>
                <SelectItem value="risk">{t('clients.sortRiskSeverity')}</SelectItem>
                <SelectItem value="name">{t('clients.sortName')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

        </div>
      )}

      {/* No results */}
      {activeClients.length > 0 && filteredActive.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground text-sm">
            {t('clients.noSearchResults')}
          </CardContent>
        </Card>
      )}

      {/* Needs attention panel */}
      {riskFlagClients.length > 0 && (
        <div className="mb-4 rounded-xl border border-destructive/40 bg-destructive/5 overflow-hidden">
          <div className="flex items-center gap-2.5 px-4 py-3 bg-destructive/10 border-b border-destructive/20">
            <div className="w-7 h-7 rounded-full bg-destructive/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
            <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-destructive">{t('clientsTab.needsAttentionTitle')}</p>
              <p className="text-xs text-destructive/70">
                {t('clientsTab.needsAttentionCount', { count: riskFlagClients.length })}
              </p>
            </div>
            <Badge variant="destructive" className="text-xs shrink-0">{riskFlagClients.length}</Badge>
          </div>
          <div className="divide-y divide-destructive/10">
            {riskFlagClients.map((client) => (
              <div key={client.id} className="cursor-pointer hover:bg-destructive/5 transition-colors" onClick={() => handleViewDetail(client)}>
                <RiskFlagClientCard client={client} onViewDetails={handleViewDetail} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active clients */}
      {normalClients.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
            {t('stats.activeClients')} ({filteredActive.length}
            {search || moodFilter !== 'all' ? ` / ${activeClients.length}` : ''})
            {(search || moodFilter !== 'all') && (
              <Badge variant="secondary" className="text-[10px]">{t('clients.filtered')}</Badge>
            )}
          </h3>
          <div className="grid gap-3">
            {normalClients.map((client) => (
              <ClientCard
                key={client.id}
                client={client}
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
        </div>
      )}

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

import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, UserPlus, AlertTriangle, Search, X, TrendingUp, TrendingDown, Minus, ChevronDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ClientCard } from './ClientCard';
import { RiskFlagClientCard } from './RiskFlagClientCard';
import { PendingClientCard } from './PendingClientCard';
import { PendingInvitationCard, type PendingInvitationRow } from './PendingInvitationCard';
import { ClientTriageList } from './ClientTriageList';
import { ClientDetailPanel } from './ClientDetailPanel';
import { TherapistInviteLinkCard } from './TherapistInviteLinkCard';
import type { Client, Assignment } from './types';

type MoodFilter = 'all' | 'risk' | 'up' | 'down' | 'stable';

interface ClientsTabProps {
  activeClients: Client[];
  pendingClients: Client[];
  pendingInvitations?: PendingInvitationRow[];
  therapistId: string;
  onInviteClick: () => void;
  onChat: (client: { therapistClientId: string; name: string }) => void;
  onVideo: (client: { therapistClientId: string; name: string }) => void;
  onGeneratePrep: (clientId: string) => void;
  onRemoveClient?: (clientUserId: string) => void;
  onNameChange?: (clientUserId: string, newName: string) => void;
  onAssignExercise?: (clientUserId: string) => void;

  onRefresh?: () => void;
  // New props for inline detail panel
  allAssignments: Assignment[];
  prepClientId: string | null;
  sessionPrep: string | null;
  prepLoading: boolean;
  prepGeneratedAt: Date | null;
  onPrepClientSelect: (clientId: string) => void;
  onGenerateSessionPrep: (clientId: string) => void;
}

export function ClientsTab({
  activeClients,
  pendingClients,
  pendingInvitations = [],
  therapistId,
  onInviteClick,
  onChat,
  onVideo,
  onGeneratePrep,
  onRemoveClient,
  onNameChange,
  onAssignExercise,
  onRefresh,

  allAssignments,
  prepClientId,
  sessionPrep,
  prepLoading,
  prepGeneratedAt,
  onPrepClientSelect,
  onGenerateSessionPrep,
}: ClientsTabProps) {
  const { t } = useTranslation('therapist');
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodFilter>('all');
  const [detailClient, setDetailClient] = useState<Client | null>(null);
  const [initialDetailTab, setInitialDetailTab] = useState('overview');
  const [invitesOpen, setInvitesOpen] = useState(false);

  const handlePrepClick = (client: Client) => {
    setInitialDetailTab('prep');
    setDetailClient(client);
    onGenerateSessionPrep(client.client_user_id);
  };

  const handleViewDetail = (client: Client) => {
    setInitialDetailTab('overview');
    setDetailClient(client);
  };

  const filteredActive = useMemo(() => {
    return activeClients.filter(c => {
      const name = c.profile.nickname || '';
      const matchesSearch = !search || name.toLowerCase().includes(search.toLowerCase());
      const matchesMood =
        moodFilter === 'all' ? true :
        moodFilter === 'risk' ? !!c.hasRiskFlag :
        moodFilter === 'up' ? c.moodTrend === 'up' :
        moodFilter === 'down' ? c.moodTrend === 'down' :
        c.moodTrend === 'stable';
      return matchesSearch && matchesMood;
    });
  }, [activeClients, search, moodFilter]);

  const riskFlagClients = filteredActive.filter(c => c.hasRiskFlag);
  const normalClients = filteredActive.filter(c => !c.hasRiskFlag);

  const moodFilters: { key: MoodFilter; label: string; icon?: React.ReactNode }[] = [
    { key: 'all', label: t('clients.filterAll') },
    { key: 'risk', label: t('clients.filterRisk'), icon: <AlertTriangle className="h-3 w-3" /> },
    { key: 'up', label: t('clients.filterUp'), icon: <TrendingUp className="h-3 w-3" /> },
    { key: 'down', label: t('clients.filterDown'), icon: <TrendingDown className="h-3 w-3" /> },
    { key: 'stable', label: t('clients.filterStable'), icon: <Minus className="h-3 w-3" /> },
  ];

  // Pending invitations/direct-invites strip — shown regardless of whether
  // the therapist already has active clients. Previously this only rendered
  // inside the "zero clients at all" empty state, so a pending invite became
  // invisible the moment a therapist had one active client.
  const pendingStrip = (pendingInvitations.length > 0 || pendingClients.length > 0) && (
    <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
      <button
        type="button"
        onClick={() => setInvitesOpen((o) => !o)}
        aria-expanded={invitesOpen}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-muted/50 transition-colors"
      >
        <span className="text-sm text-muted-foreground">
          {pendingInvitations.length + pendingClients.length} invitation
          {pendingInvitations.length + pendingClients.length > 1 ? 's' : ''} awaiting a response
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${invitesOpen ? 'rotate-180' : ''}`}
        />
      </button>
      {invitesOpen && (
        <div className="p-3 pt-0 space-y-2">
          {pendingInvitations.map((inv) => (
            <PendingInvitationCard key={inv.id} invitation={inv} onChanged={onRefresh} />
          ))}
          {pendingClients.map((client) => (
            <PendingClientCard key={client.id} client={client} onCancelled={onRefresh} />
          ))}
        </div>
      )}
    </div>
  );

  // If a client is selected, show inline detail panel
  if (detailClient) {
    return (
      <ClientDetailPanel
        client={detailClient}
        allClients={activeClients}
        assignments={allAssignments}
        onBack={() => setDetailClient(null)}
        onChat={onChat}
        prepClientId={prepClientId}
        sessionPrep={sessionPrep}
        prepLoading={prepLoading}
        prepGeneratedAt={prepGeneratedAt}
        onPrepClientSelect={onPrepClientSelect}
        onGeneratePrep={onGenerateSessionPrep}
        initialTab={initialDetailTab}
      />
    );
  }

  if (activeClients.length === 0 && pendingClients.length === 0 && pendingInvitations.length === 0) {
    return (
      <div className="space-y-4">
        <TherapistInviteLinkCard />

        {/* Pending invitations live in one quiet, foldable strip so the client
            list stays a list of actual clients. */}
        {pendingStrip}
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your client workspace</h3>
            <p className="text-muted-foreground mb-4">
              You can use Theralink to organise your practice even without connected clients.
              Notes, tasks, and availability all work standalone.
              Invite clients when you're ready.
            </p>
            <Button onClick={onInviteClick}>
              <UserPlus className="h-4 w-4 mr-2" />
              {t('clients.inviteClient')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-foreground">Clients</h2>
        <Button size="sm" onClick={onInviteClick}>
          <UserPlus className="h-4 w-4 mr-2" />
          Invite a client
        </Button>
      </div>
      <TherapistInviteLinkCard />
      {pendingStrip}

      {/* Triage list — clients needing review */}
      {activeClients.length > 0 && moodFilter === 'all' && !search && (
        <ClientTriageList clients={activeClients} onSelectClient={handleViewDetail} />
      )}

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
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="relative -mx-1">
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
                        : activeClients.filter(c => c.moodTrend === 'stable').length})
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-background to-transparent sm:hidden" />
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

      {/* Crisis Alerts panel */}
      {riskFlagClients.length > 0 && (
        <div className="mb-4 rounded-xl border border-destructive/40 bg-destructive/5 overflow-hidden">
          <div className="flex items-center gap-2.5 px-4 py-3 bg-destructive/10 border-b border-destructive/20">
            <div className="w-7 h-7 rounded-full bg-destructive/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-destructive">Crisis Alerts</p>
              <p className="text-xs text-destructive/70">
                {riskFlagClients.length} client{riskFlagClients.length > 1 ? 's' : ''} with active risk flags. review and follow up
              </p>
            </div>
            <Badge variant="destructive" className="text-xs shrink-0">{riskFlagClients.length}</Badge>
          </div>
          <div className="divide-y divide-destructive/10">
            {riskFlagClients.map((client) => (
              <div key={client.id} className="cursor-pointer hover:bg-destructive/5 transition-colors" onClick={() => handleViewDetail(client)}>
                <RiskFlagClientCard client={client} />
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

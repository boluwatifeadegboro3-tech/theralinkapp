import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Activity, Brain, FileText, ClipboardList, Calendar, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';
import { ClientDetailOverview } from './ClientDetailOverview';
import { SessionPrepTab } from './SessionPrepTab';
import { SessionNotesEditor } from './SessionNotesEditor';
import { SessionNotesHistory } from './SessionNotesHistory';
import { BetweenSessionActivity } from './BetweenSessionActivity';
import { useAuth } from '@/lib/auth';
import type { Client, Assignment } from './types';

interface ClientDetailPanelProps {
  client: Client;
  allClients: Client[];
  assignments: Assignment[];
  onBack: () => void;
  onChat: (info: { therapistClientId: string; name: string }) => void;
  prepClientId: string | null;
  sessionPrep: string | null;
  prepLoading: boolean;
  prepGeneratedAt: Date | null;
  onPrepClientSelect: (clientId: string) => void;
  onGeneratePrep: (clientId: string) => void;
  initialTab?: string;
}

export function ClientDetailPanel({
  client,
  allClients,
  assignments,
  onBack,
  onChat,
  prepClientId,
  sessionPrep,
  prepLoading,
  prepGeneratedAt,
  onPrepClientSelect,
  onGeneratePrep,
  initialTab = 'overview',
}: ClientDetailPanelProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [activeTab, setActiveTab] = useState(initialTab);
  const [notesKey, setNotesKey] = useState(0);

  const clientName = client.profile.nickname || 'Client';
  const effectiveClientId = client.client_user_id || client.external_client_id || client.id;
  const isExternal = client.is_external;

  const moodIcon = client.moodTrend === 'up'
    ? <TrendingUp className="h-3.5 w-3.5 text-[hsl(var(--success,142_70%_45%))]" />
    : client.moodTrend === 'down'
    ? <TrendingDown className="h-3.5 w-3.5 text-destructive" />
    : <Minus className="h-3.5 w-3.5 text-muted-foreground" />;

  const clientAssignments = assignments.filter(a => a.client_id === effectiveClientId);

  // Auto-select this client for prep when switching to prep tab
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'prep' && prepClientId !== effectiveClientId) {
      onPrepClientSelect(effectiveClientId);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8 mt-0.5" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <span className="text-base font-bold text-primary">{clientName[0].toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground truncate">{clientName}</h2>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                {moodIcon}
                {client.lastCheckIn
                  ? `Mood ${client.lastCheckIn.mood_int}/10 · ${formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })}`
                  : 'No check in data'}
              </p>
            </div>
            {client.hasRiskFlag && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertTriangle className="h-3 w-3" />
                Risk
              </Badge>
            )}
          </div>
        </div>
        {!isExternal && (
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs h-8 shrink-0"
            onClick={() => onChat({ therapistClientId: client.therapistClientId || client.id, name: clientName })}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Chat
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="w-full grid grid-cols-4 h-9">
          <TabsTrigger value="overview" className="text-xs gap-1.5 px-2">
            <Activity className="h-3.5 w-3.5 hidden sm:block" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="prep" className="text-xs gap-1.5 px-2">
            <Brain className="h-3.5 w-3.5 hidden sm:block" />
            Prep
          </TabsTrigger>
          <TabsTrigger value="notes" className="text-xs gap-1.5 px-2">
            <FileText className="h-3.5 w-3.5 hidden sm:block" />
            Notes
          </TabsTrigger>
          <TabsTrigger value="activity" className="text-xs gap-1.5 px-2">
            <ClipboardList className="h-3.5 w-3.5 hidden sm:block" />
            Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <ClientDetailOverview client={client} />
        </TabsContent>

        <TabsContent value="prep" className="mt-4">
          <SessionPrepTab
            activeClients={allClients}
            selectedClientId={effectiveClientId}
            onClientSelect={onPrepClientSelect}
            onGenerate={() => onGeneratePrep(effectiveClientId)}
            sessionPrep={prepClientId === effectiveClientId ? sessionPrep : null}
            isLoading={prepClientId === effectiveClientId ? prepLoading : false}
            generatedAt={prepClientId === effectiveClientId ? prepGeneratedAt : null}
          />
        </TabsContent>

        <TabsContent value="notes" className="mt-4 space-y-4">
          {user && (
            <>
              <SessionNotesEditor
                therapistId={user.id}
                clientId={effectiveClientId}
                onSave={() => setNotesKey(k => k + 1)}
              />
              <SessionNotesHistory
                key={notesKey}
                therapistId={user.id}
                clientId={effectiveClientId}
              />
            </>
          )}
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <BetweenSessionActivity assignments={clientAssignments} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

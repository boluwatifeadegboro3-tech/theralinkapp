import { useTranslation } from 'react-i18next';
import { Users, UserPlus, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClientCard } from './ClientCard';
import { RiskFlagClientCard } from './RiskFlagClientCard';
import { PendingClientCard } from './PendingClientCard';
import type { Client } from './types';

interface ClientsTabProps {
  activeClients: Client[];
  pendingClients: Client[];
  onInviteClick: () => void;
  onChat: (client: { therapistClientId: string; name: string }) => void;
  onVideo: (client: { therapistClientId: string; name: string }) => void;
  onGeneratePrep: (clientId: string) => void;
  onRemoveClient?: (clientUserId: string) => void;
  onNameChange?: (clientUserId: string, newName: string) => void;
  onRefresh?: () => void;
}

export function ClientsTab({
  activeClients,
  pendingClients,
  onInviteClick,
  onChat,
  onVideo,
  onGeneratePrep,
  onRemoveClient,
  onNameChange,
  onRefresh,
}: ClientsTabProps) {
  const { t } = useTranslation('therapist');
  const riskFlagClients = activeClients.filter(c => c.hasRiskFlag);
  const normalClients = activeClients.filter(c => !c.hasRiskFlag);

  if (activeClients.length === 0 && pendingClients.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">{t('clients.noClients')}</h3>
          <p className="text-muted-foreground mb-4">
            Invite your first client to get started with the therapist portal.
          </p>
          <Button onClick={onInviteClick}>
            <UserPlus className="h-4 w-4 mr-2" />
            {t('clients.inviteClient')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Clients needing attention */}
      {riskFlagClients.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-destructive mb-2 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {t('clients.riskFlag')}
          </h3>
          <div className="space-y-2">
            {riskFlagClients.map((client) => (
              <RiskFlagClientCard key={client.id} client={client} />
            ))}
          </div>
        </div>
      )}

      {/* Active clients */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground mb-2">
          {t('stats.activeClients')} ({activeClients.length})
        </h3>
        <div className="grid gap-3">
          {normalClients.map((client) => (
            <ClientCard
              key={client.id}
              client={client}
              onChat={onChat}
              onVideo={onVideo}
              onGeneratePrep={onGeneratePrep}
              onRemoveClient={onRemoveClient}
              onNameChange={onNameChange}
            />
          ))}
        </div>
      </div>

      {/* Pending invitations */}
      {pendingClients.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">
            {t('invite.pending')} ({pendingClients.length})
          </h3>
          <div className="grid gap-2">
            {pendingClients.map((client) => (
              <PendingClientCard key={client.id} client={client} onCancelled={onRefresh} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

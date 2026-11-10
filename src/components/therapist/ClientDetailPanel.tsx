import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Activity, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';
import { ClientDetailOverview } from './ClientDetailOverview';
import { ChatWindow } from '@/components/communication';
import { useAuth } from '@/lib/auth';
import type { Client } from './types';

interface ClientDetailPanelProps {
  client: Client;
  onBack: () => void;
  initialTab?: string;
}

export function ClientDetailPanel({
  client,
  onBack,
  initialTab = 'overview',
}: ClientDetailPanelProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [activeTab, setActiveTab] = useState(initialTab);

  const clientName = client.profile.nickname || 'Client';
  const isExternal = client.is_external;

  const moodIcon = client.moodTrend === 'up'
    ? <TrendingUp className="h-3.5 w-3.5 text-[hsl(var(--success,142_70%_45%))]" />
    : client.moodTrend === 'down'
    ? <TrendingDown className="h-3.5 w-3.5 text-destructive" />
    : <Minus className="h-3.5 w-3.5 text-muted-foreground" />;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 h-8 w-8 mt-0.5"
          onClick={onBack}
          aria-label={t('clientDetailPanel.backAria')}
        >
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
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid grid-cols-2 h-9">
          <TabsTrigger value="overview" className="text-xs gap-1.5 px-2">
            <Activity className="h-3.5 w-3.5 hidden sm:block" />
            {t('clientDetailPanel.overview')}
          </TabsTrigger>
          <TabsTrigger value="chat" className="text-xs gap-1.5 px-2" disabled={isExternal}>
            <MessageCircle className="h-3.5 w-3.5 hidden sm:block" />
            {t('clientDetailPanel.chat')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <ClientDetailOverview client={client} />
        </TabsContent>

        <TabsContent value="chat" className="mt-4">
          {user && !isExternal ? (
            <div className="h-[520px] rounded-xl border border-border overflow-hidden">
              <ChatWindow
                therapistClientId={client.therapistClientId || client.id}
                otherPartyName={clientName}
                viewerRole="therapist"
              />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-8 text-center">
              {t('clientDetailPanel.chatUnavailableExternal')}
            </p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

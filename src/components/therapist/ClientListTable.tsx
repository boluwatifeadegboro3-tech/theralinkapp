import { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Minus, ChevronRight, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from '@/lib/dateFormat';
import type { Client } from './types';
import { useTranslation } from 'react-i18next';

interface ClientListTableProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
  onChat?: (client: Client) => void;
}

type FilterTab = 'all' | 'active' | 'attention' | 'inactive';

const engagementStyles = {
  high: 'bg-green-500/10 text-green-700 dark:text-green-400',
  medium: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  low: 'bg-destructive/10 text-destructive',
};

const statusDot = {
  high: 'bg-green-500',
  medium: 'bg-amber-500',
  low: 'bg-destructive',
};

function getStatusTag(client: Client): { label: string; className: string } {
  if (client.hasRiskFlag || client.moodTrend === 'down') {
    return { label: 'Needs Attention', className: 'bg-destructive/10 text-destructive' };
  }
  if (client.engagementLevel === 'low') {
    return { label: 'Monitor', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' };
  }
  return { label: 'Stable', className: 'bg-green-500/10 text-green-700 dark:text-green-400' };
}

function MoodArrow({ trend }: { trend?: 'up' | 'down' | 'stable' }) {
  if (trend === 'up') return <TrendingUp className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />;
  if (trend === 'down') return <TrendingDown className="h-3.5 w-3.5 text-destructive" />;
  return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
}

const filterTabs: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'attention', label: 'Needs Attention' },
  { key: 'inactive', label: 'Inactive' },
];

function filterClients(clients: Client[], filter: FilterTab): Client[] {
  switch (filter) {
    case 'active':
      return clients.filter(c => c.engagementLevel !== 'low' && !c.hasRiskFlag && c.moodTrend !== 'down');
    case 'attention':
      return clients.filter(c => c.hasRiskFlag || c.moodTrend === 'down' || c.engagementLevel === 'low');
    case 'inactive':
      return clients.filter(c => c.engagementLevel === 'low' && !c.hasRiskFlag);
    default:
      return clients;
  }
}

export function ClientListTable({ clients, onSelectClient, onChat }: ClientListTableProps) {
  const { t } = useTranslation('therapist');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const byFilter = filterClients(clients, activeFilter);
  const filtered = byFilter.filter(c => {
    const name = c.profile.nickname || '';
    return name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground">All Clients</h2>
        <span className="text-xs text-muted-foreground">{clients.length} total</span>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 mb-3 overflow-x-auto scrollbar-hide">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap ${
              activeFilter === tab.key
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-muted-foreground border-border hover:bg-accent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Search clients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 text-sm rounded-lg"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">No clients found</p>
      ) : (
        <div className="rounded-xl border bg-card overflow-hidden">
          {/* Desktop header */}
          <div className={`hidden sm:grid ${onChat ? 'grid-cols-[1fr_90px_80px_100px_80px_100px_40px]' : 'grid-cols-[1fr_90px_80px_100px_80px_100px]'} gap-2 px-4 py-2.5 border-b bg-muted/30 text-[11px] font-medium text-muted-foreground uppercase tracking-wider`}>
            <span>Name</span>
            <span>Status</span>
            <span>Mood</span>
            <span>Last Activity</span>
            <span>Engagement</span>
            <span>Tag</span>
            {onChat && <span />}
          </div>

          {filtered.map((client) => {
            const name = client.profile.nickname || 'Client';
            const engagement = client.engagementLevel || 'low';
            const lastActivity = client.lastCheckIn
              ? formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })
              : 'Never';
            const tag = getStatusTag(client);

            return (
              <button
                key={client.id}
                onClick={() => onSelectClient(client)}
                className="w-full text-left border-b last:border-b-0 hover:bg-accent/50 transition-colors"
              >
                {/* Desktop row */}
                <div className={`hidden sm:grid ${onChat ? 'grid-cols-[1fr_90px_80px_100px_80px_100px_40px]' : 'grid-cols-[1fr_90px_80px_100px_80px_100px]'} gap-2 items-center px-4 py-3`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${statusDot[engagement]}`} />
                    <span className="text-sm font-medium truncate">{name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground capitalize">{client.status}</span>
                  <MoodArrow trend={client.moodTrend} />
                  <span className="text-xs text-muted-foreground">{lastActivity}</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${engagementStyles[engagement]}`}>
                    {engagement}
                  </span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${tag.className}`}>
                    {tag.label}
                  </span>
                  {onChat && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0"
                      onClick={(e) => { e.stopPropagation(); onChat(client); }}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>

                {/* Mobile row */}
                <div className="sm:hidden flex items-center gap-3 px-4 py-3">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${statusDot[engagement]}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{name}</p>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${tag.className}`}>
                        {tag.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <MoodArrow trend={client.moodTrend} />
                      <span className="text-[11px] text-muted-foreground">{lastActivity}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${engagementStyles[engagement]}`}>
                    {engagement}
                  </span>
                  {onChat && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0"
                      onClick={(e) => { e.stopPropagation(); onChat(client); }}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

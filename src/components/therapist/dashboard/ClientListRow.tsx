import { ChevronRight, AlertTriangle, Lock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { MoodBar } from '@/components/ui/MoodBar';
import { getTagStyle } from '@/lib/tagColors';
import type { Client } from '../types';

interface ClientListRowProps {
  client: Client;
  tags?: string[];
  onSelect: (client: Client) => void;
  delayClass?: string;
}

// Deterministic pastel avatar color from client name.
function colorFromName(name: string): string {
  const palette = [
    'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
    'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-300',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
  return palette[Math.abs(hash) % palette.length];
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ClientListRow({ client, tags = [], onSelect, delayClass = '' }: ClientListRowProps) {
  const name = client.profile.nickname || 'Client';
  const isAlert = !!client.hasRiskFlag || client.moodTrend === 'down';
  const lastActivity = client.lastCheckIn
    ? formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })
    : 'No check ins yet';
  const checkinCount = client.checkInCount14Days ?? 0;
  const mood = client.lastCheckIn?.mood_int;
  const stress = client.lastCheckIn?.stress_int;

  const locked = !!client.isLockedByBilling;

  return (
    <button
      onClick={() => onSelect(client)}
      className={`w-full text-left rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-sm animate-fade-up opacity-0 ${delayClass} ${
        locked
          ? 'bg-muted/40 border-border/60 opacity-70 hover:opacity-90'
          : isAlert
          ? 'bg-destructive/5 border-destructive/20 hover:border-destructive/40'
          : 'bg-card border-border hover:border-primary/30'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className={`h-11 w-11 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${colorFromName(name)}`}>
          {initials(name)}
        </div>

        {/* Name + alert + meta */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-foreground truncate">{name}</p>
            {locked && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                <Lock className="h-3 w-3" />
                Locked — billing paused
              </span>
            )}
            {!locked && isAlert && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-destructive">
                <AlertTriangle className="h-3 w-3" />
                {client.hasRiskFlag ? 'Risk flag' : 'Mood declining'}
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
            {locked ? 'Update billing to resume interaction' : `Last check in: ${lastActivity} · ${checkinCount} in 14d`}
          </p>
        </div>


        {/* Tags */}
        {tags.length > 0 && (
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            {tags.slice(0, 2).map((t) => {
              const s = getTagStyle(t);
              return (
                <span
                  key={t}
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${s.bg} ${s.text} ${s.border}`}
                >
                  {t}
                </span>
              );
            })}
          </div>
        )}

        {/* Mood + stress bars */}
        <div className="hidden lg:block w-32 shrink-0 space-y-1">
          {mood !== undefined ? (
            <>
              <MoodBar value={mood} type="mood" />
              {stress !== undefined && <MoodBar value={stress} type="stress" />}
            </>
          ) : (
            <span className="text-[10px] text-muted-foreground italic">No data</span>
          )}
        </div>

        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
      </div>
    </button>
  );
}

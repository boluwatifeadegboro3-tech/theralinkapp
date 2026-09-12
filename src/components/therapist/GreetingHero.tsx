import { useAuth } from '@/lib/auth';

export function GreetingHero() {
  const { profile } = useAuth();
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = profile?.nickname || 'there';
  // Set on the application / editable in Profile → Public identity, e.g.
  // "Dr", "Counsellor", "Psychotherapist". Left blank shows just the name.
  const title = profile?.professional_title?.trim();

  return (
    <div className="rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 p-6 sm:p-8">
      <div className="flex items-center justify-between gap-6">
        <div className="space-y-2 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            {timeGreeting}, {title ? `${title} ${name}` : name}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
            Track your clients' engagement between sessions and make your therapy delivery more efficient.
          </p>
        </div>
        <div className="hidden sm:flex shrink-0 w-24 h-24 rounded-2xl bg-primary/8 items-center justify-center">
          <span className="text-4xl">🧠</span>
        </div>
      </div>
    </div>
  );
}

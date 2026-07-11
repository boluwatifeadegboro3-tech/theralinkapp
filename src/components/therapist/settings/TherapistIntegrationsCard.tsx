import { Plug, Calendar, Video, CreditCard } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const INTEGRATIONS = [
  { icon: Calendar, name: 'Google Calendar', desc: 'Two-way sync of sessions and availability.', status: 'coming' as const },
  { icon: Video, name: 'Zoom', desc: 'Auto-generate meeting links for video sessions.', status: 'coming' as const },
  { icon: CreditCard, name: 'Stripe', desc: 'Billing for your Theralink subscription.', status: 'active' as const },
];

export function TherapistIntegrationsCard() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Plug className="h-4 w-4 text-primary" /> Connected integrations
      </h3>
      <div className="space-y-3">
        {INTEGRATIONS.map(({ icon: Icon, name, desc, status }) => (
          <div key={name} className="flex items-start justify-between gap-4 p-3 rounded-lg bg-muted/30">
            <div className="flex items-start gap-3">
              <Icon className="h-4 w-4 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">{name}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </div>
            <Badge variant={status === 'active' ? 'default' : 'secondary'} className="shrink-0">
              {status === 'active' ? 'Connected' : 'Coming soon'}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

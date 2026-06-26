import { useNavigate } from 'react-router-dom';
import {
  LineChart,
  Line,
  ResponsiveContainer,
  YAxis,
  Tooltip,
} from 'recharts';
import {
  ArrowLeft,
  TrendingDown,
  TrendingUp,
  Moon,
  AlertTriangle,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SessionSavingsCard } from '@/components/therapist/demo/SessionSavingsCard';
import {
  DEMO_CLIENT,
  DEMO_PRE_SESSION_BULLETS,
} from '@/data/demoTherapistClient';
import { usePageMeta } from '@/hooks/usePageMeta';

function MiniTrend({
  data,
  dataKey,
  color,
}: {
  data: any[];
  dataKey: string;
  color: string;
}) {
  return (
    <div className="h-16 w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
          <Tooltip
            contentStyle={{
              fontSize: 12,
              borderRadius: 8,
              border: '1px solid hsl(var(--border))',
            }}
            labelFormatter={() => ''}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function TherapistDemoClient() {
  usePageMeta({ title: 'Sample client · TheraLink', description: 'Read-only example client dashboard.' });
  const navigate = useNavigate();
  const c = DEMO_CLIENT;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-5 py-8 md:py-12">
        <button
          onClick={() => navigate('/therapist/welcome')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-900 px-4 py-3 text-sm mb-6">
          <span className="font-semibold">Demo client</span> · Read-only example.
          Add a real client when you're ready.
        </div>

        {/* Header strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-foreground">
              {c.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              Last check in: {c.lastCheckInLabel} · Sessions: {c.sessionsCadence}
            </p>
          </div>
          <Badge variant="destructive" className="gap-1">
            <AlertTriangle className="h-3 w-3" />
            Risk: Moderate (was Low)
          </Badge>
        </div>

        {/* Trend cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Mood</p>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </div>
            <p className="mt-1 text-lg font-semibold text-foreground">
              ↓ 25% this week
            </p>
            <MiniTrend
              data={c.checkIns}
              dataKey="mood"
              color="hsl(var(--primary))"
            />
          </div>
          <div className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Stress</p>
              <TrendingUp className="h-4 w-4 text-red-500" />
            </div>
            <p className="mt-1 text-lg font-semibold text-foreground">High</p>
            <MiniTrend data={c.checkIns} dataKey="stress" color="#dc2626" />
          </div>
          <div className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Sleep</p>
              <Moon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-1 text-lg font-semibold text-foreground">
              7h → 4h
            </p>
            <MiniTrend data={c.checkIns} dataKey="sleepHours" color="#6366f1" />
          </div>
        </div>

        {/* Session-saving insight */}
        <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6 mb-6">
          <p className="text-xs uppercase tracking-wider text-primary font-semibold mb-2">
            What you'd know before today's session
          </p>
          <ul className="space-y-2">
            {DEMO_PRE_SESSION_BULLETS.map((b) => (
              <li key={b} className="flex items-start gap-2 text-foreground">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Recent journal */}
        <section className="rounded-2xl border border-card-border bg-card p-6 mb-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">
            Recent journal entry · {c.recentJournal.date}
          </p>
          <p className="text-foreground italic leading-relaxed">
            "{c.recentJournal.text}"
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {c.recentJournal.tags.map((t) => (
              <Badge key={t} variant="secondary" className="text-xs">
                {t}
              </Badge>
            ))}
          </div>
        </section>

        {/* AI insight */}
        <section className="rounded-2xl border border-card-border bg-card p-6 mb-6">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">
                AI insight
              </p>
              <p className="text-foreground leading-relaxed">{c.aiInsight}</p>
            </div>
          </div>
        </section>

        <SessionSavingsCard
          variant="footer"
          minutes={c.minutesSavedPerSession}
        />

        <div className="mt-8 flex flex-col gap-3">
          <Button
            size="lg"
            className="h-12 gap-2"
            onClick={() => navigate('/therapist')}
          >
            <UserPlus className="h-4 w-4" />
            Add my first real client
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12"
            onClick={() => navigate('/therapist/demo-client-experience')}
          >
            View the client experience
          </Button>
          <button
            type="button"
            onClick={() => navigate('/therapist')}
            className="mx-auto mt-1 text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Go to my console
          </button>
        </div>
      </div>
    </div>
  );
}

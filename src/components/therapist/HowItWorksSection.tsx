import { useState } from 'react';
import { ChevronDown, LayoutDashboard, AlertTriangle, Users, Brain, Sparkles, ClipboardList, Briefcase, Shield, HelpCircle } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: LayoutDashboard,
    title: 'Practice Overview',
    description:
      'See your active clients, who needs attention, mood trends, and engagement at a glance. The four cards at the top give you instant awareness of your entire practice.',
  },
  {
    icon: AlertTriangle,
    title: 'Needs Attention',
    description:
      'Clients flagged for mood decline, inactivity, or distress are surfaced here so you can prioritise outreach. Red and yellow indicators show severity at a glance.',
  },
  {
    icon: Users,
    title: 'Client List',
    description:
      'Your full client roster with status tags (Stable, Monitor, Needs Attention), mood trends, and engagement levels. Use the filter tabs to focus on specific groups, and click any row for details.',
  },
  {
    icon: Brain,
    title: 'Weekly Insights',
    description:
      'AI-generated intelligence on base-wide trends. mood improvements, anxiety spikes, and engagement patterns. This helps you spot what\'s changing across your caseload without reviewing each client individually.',
  },
  {
    icon: Sparkles,
    title: 'Pre-Session Digest',
    description:
      'Get AI-powered summaries of each client\'s recent activity, mood, and tool usage before your session. The preview on the main page highlights the three clients who need the most preparation.',
  },
  {
    icon: ClipboardList,
    title: 'Assignments',
    description:
      'Create and track homework exercises, reflection tasks, and guided tracks for your clients. Assign to multiple clients at once and monitor completion rates from the Assignments tab.',
  },
  {
    icon: Briefcase,
    title: 'Workspace',
    description:
      'Your private clinical workspace for session notes, treatment goals, and observations. nothing here is shared with clients. Use it to keep a running record across sessions.',
  },
  {
    icon: Shield,
    title: 'Moderation',
    description:
      'Manage peer support circles you moderate, log sessions, and track your earnings. Session logs are submitted for approval and payments are tracked automatically.',
  },
];

export function HowItWorksSection() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <section className="rounded-xl border bg-card p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-primary uppercase tracking-wide flex items-center gap-2">
          <HelpCircle className="h-4 w-4" />
          How the Console Works
        </h2>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-muted-foreground h-7"
          onClick={() => setVisible(false)}
        >
          Dismiss
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        A quick guide to every section of your therapist console. Expand any item to learn more.
      </p>

      <Accordion type="single" collapsible className="w-full">
        {features.map((feature) => (
          <AccordionItem key={feature.title} value={feature.title}>
            <AccordionTrigger className="text-sm hover:no-underline py-3 gap-3">
              <span className="flex items-center gap-2.5 text-left">
                <feature.icon className="h-4 w-4 text-primary shrink-0" />
                {feature.title}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <p className="text-xs text-muted-foreground leading-relaxed pl-6.5">
                {feature.description}
              </p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

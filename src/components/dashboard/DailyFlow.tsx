import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sun, Moon, Wind, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';
export function dailyFlowPeriod(hour: number) { return hour >= 4 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'midday' : 'evening'; }
export function DailyFlow({ checkedIn }: { checkedIn: boolean }) {
  const say = useSay();
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => { const timer = window.setInterval(() => setHour(new Date().getHours()), 60000); return () => window.clearInterval(timer); }, []);
  const period = dailyFlowPeriod(hour);
  const steps = [
    { id: 'morning', label: 'Check in with yourself', time: 'Morning', href: '/check-in', icon: Sun, completed: checkedIn },
    { id: 'midday', label: 'Take a breathing pause', time: 'During the day', href: '/emergency-calm?start=breathing', icon: Wind, completed: false },
    { id: 'evening', label: 'Close the day gently', time: 'Evening', href: '/moments/cant-sleep', icon: Moon, completed: false },
  ];
  return <section aria-labelledby="daily-flow-title" className="border-t border-border py-5"><h2 id="daily-flow-title" className="font-display text-xl">{say('Your daily flow')}</h2><ol className="mt-4 divide-y divide-border">{steps.map(step => <li key={step.id} className="flex items-center gap-3 py-3"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${period === step.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{step.completed ? <Check className="h-5 w-5" aria-hidden="true" /> : <step.icon className="h-5 w-5" aria-hidden="true" />}</span><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{step.time}{period === step.id ? say(' · Now') : ''}</p><p className="text-sm font-medium">{step.completed ? say('You checked in today') : say(step.label)}</p></div><Button asChild variant="ghost" size="icon" aria-label={say(step.label)}><Link to={step.href}><ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button></li>)}</ol></section>;
}
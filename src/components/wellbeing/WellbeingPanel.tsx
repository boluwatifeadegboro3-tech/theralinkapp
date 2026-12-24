import { useId, useState } from 'react';
import { withReturnRoute } from '@/lib/returnRoute';
import { Link, useLocation } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { useWellbeingScore } from '@/hooks/useWellbeingScore';
import { average, WELLBEING_DIMENSIONS, WELLBEING_SUPPORT, wellbeingObservations, wellbeingAssociations, type WellbeingKey } from '@/lib/wellbeing';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { BrandLoader } from '@/components/BrandLoader';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

export function WellbeingPanel({ compact = false, clientId }: { compact?: boolean; clientId?: string }) {
  const say = useSay();
  const location = useLocation();
  const origin = `${location.pathname}${location.search}${location.hash}`;
  const { data, isLoading, isError, refetch } = useWellbeingScore(clientId);
  const [range, setRange] = useState<7 | 30 | 90 | 365>(7);
  const [measure, setMeasure] = useState<'score' | WellbeingKey>('score');
  const id = useId();
  if (isLoading) return <BrandLoader />;
  if (isError || !data) return <section className="space-y-3 border-t border-border py-5"><p role="alert">{say('Your wellbeing information could not be loaded.')}</p><Button variant="outline" onClick={() => void refetch()}><RefreshCw className="mr-2 h-4 w-4" />{say('Try again')}</Button></section>;
  const today = data.days[data.days.length - 1];
  const week = data.days.slice(-7);
  const lastWeek = data.days.slice(-14, -7);
  const current = data.days.slice(-range);
  const previous = data.days.slice(-range * 2, -range);
  const recorded = current.filter(d => d.score !== null);
  const recent = data.days.slice().reverse().find(d => d.score !== null);
  const rolling = average(week.map(d => d.score));
  const mean = average(current.map(d => d.score));
  const previousMean = average(previous.map(d => d.score));
  const canCompare = recorded.length >= 3 && previous.filter(d => d.score !== null).length >= 3;
  const delta = canCompare && mean !== null && previousMean !== null ? mean - previousMean : null;
  const dimensions = WELLBEING_DIMENSIONS.map(d => ({ ...d, value: average(current.map(day => day.dimensions[d.key])), previous: average(previous.map(day => day.dimensions[d.key])) }));
  const support = data.personalisation ? dimensions.filter(d => d.value !== null && d.value < 50).sort((a, b) => (a.value ?? 100) - (b.value ?? 100)).slice(0, 2) : [];
  const observations = wellbeingObservations(week, lastWeek, say);
  const associations = wellbeingAssociations(current, say);
  const score = today?.score ?? recent?.score ?? null;
  return <section aria-labelledby={`${id}-title`} className="space-y-5 border-t border-border py-6 text-foreground">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 id={`${id}-title`} className="font-display text-2xl">{say('Wellbeing Score')}</h2><p className="mt-1 text-sm text-muted-foreground">{say('Your own ratings, not a diagnosis or a measure of your worth.')}</p></div>
      {compact && <Button variant="ghost" asChild><Link to="/progress?tab=summary">{say('See wellbeing')} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>}
    </header>
    <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
      <div><p className="text-sm text-muted-foreground">{today?.score !== null && today?.score !== undefined ? say("Today's score") : recent ? say('Latest · {{date}}', { date: new Date(`${recent.date}T12:00:00Z`).toLocaleDateString(dateLanguage()) }) : say("Today's score")}</p><p className="mt-1 font-display text-5xl">{score ?? '—'}<span className="ml-1 text-lg text-muted-foreground">/100</span></p></div>
      <div><p className="text-sm text-muted-foreground">{say('7-day rolling average')}</p><p className="mt-1 font-display text-2xl">{rolling ?? '—'}<span className="ml-1 text-sm text-muted-foreground">{say('{{number}}/7 days recorded', { number: week.filter(d => d.score !== null).length })}</span></p></div>
    </div>
    {week.every(d => d.score === null) && !clientId && <div className="space-y-3"><p className="text-sm leading-6 text-muted-foreground">{say("Your weekly check-up gives this week's score: five quick ratings, about 30 seconds. Unanswered questions are not counted as zero.")}</p><Button variant="outline" asChild><Link to="/check-up">{say('Do your weekly check-up')} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div>}
    {score !== null && <p className="text-sm leading-6 text-muted-foreground">{today?.score != null ? say('These five ratings describe how things feel to you today.') : say('This is your latest complete check-in, not a score for today.')} {say('Fluctuations are natural; there is no perfect number to reach.')}</p>}
    {!compact && <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={say('Wellbeing time period')}>{([7, 30, 90, 365] as const).map(n => <Button key={n} variant={range === n ? 'default' : 'outline'} size="sm" aria-pressed={range === n} onClick={() => setRange(n)}>{n === 7 ? say('Week') : n === 30 ? say('Month') : n === 90 ? say('3 months') : say('Year')}</Button>)}</div>
      <p className="text-sm text-muted-foreground">{say('Complete days in this period: {{number}}.', { number: recorded.length })} {mean !== null ? `${say('Average {{mean}}/100.', { mean })} ` : ''}{delta !== null ? say(delta >= 0 ? '{{points}} points higher than the previous {{range}} days ({{previous}}/100).' : '{{points}} points lower than the previous {{range}} days ({{previous}}/100).', { points: Math.abs(delta), range, previous: previousMean ?? 0 }) : say('A comparison needs at least three complete days in each period.')}</p>
      <div className="space-y-3"><label className="block text-sm font-medium" htmlFor={`${id}-measure`}>{say('Chart measure')}</label><select id={`${id}-measure`} className="max-w-full rounded-md border border-border bg-background px-3 py-2 text-foreground" value={measure} onChange={e => setMeasure(e.target.value as typeof measure)}><option value="score">{say('Overall wellbeing')}</option>{WELLBEING_DIMENSIONS.map(d => <option key={d.key} value={d.key}>{say(d.label)}</option>)}</select>
        {current.some(d => (measure === 'score' ? d.score : d.dimensions[measure]) !== null) ? <div className="h-64 w-full min-w-0" role="region" aria-label={say('Wellbeing trend chart')}><ResponsiveContainer width="100%" height="100%"><LineChart data={current.map(d => ({ date: d.date, value: measure === 'score' ? d.score : d.dimensions[measure] }))} margin={{ top: 12, right: 15, bottom: 4, left: 0 }}><CartesianGrid stroke="hsl(var(--border))" vertical={false} /><XAxis dataKey="date" minTickGap={35} tickFormatter={s => new Date(`${s}T12:00:00Z`).toLocaleDateString(dateLanguage(), { month: 'short', day: 'numeric' })} stroke="hsl(var(--muted-foreground))" /><YAxis domain={[0, 100]} width={35} stroke="hsl(var(--muted-foreground))" /><Tooltip labelFormatter={s => String(s)} formatter={v => [v === null ? say('Not recorded') : `${v}/100`, measure === 'score' ? say('Wellbeing') : say(WELLBEING_DIMENSIONS.find(d => d.key === measure)?.label ?? '')]} contentStyle={{ background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', borderColor: 'hsl(var(--border))' }} /><Line dataKey="value" type="linear" stroke="hsl(var(--primary))" strokeWidth={2} connectNulls={false} dot={range <= 30} isAnimationActive={false} /></LineChart></ResponsiveContainer></div> : <p className="text-sm text-muted-foreground">{say('No ratings for this measure yet.')}</p>}
      </div>
      <div className="space-y-4"><h3 className="font-display text-xl">{say('Five wellbeing areas')}</h3>{dimensions.map(d => <div key={d.key}><div className="mb-2 flex flex-wrap justify-between gap-2 text-sm"><span>{say(d.label)} <span className="text-muted-foreground">{Math.round(d.weight * 100)}%</span></span><span>{d.value === null ? say('Not recorded') : `${d.value}/100`}{d.value !== null && d.previous !== null && canCompare ? say(' · previous {{previous}}', { previous: d.previous }) : ''}</span></div><Progress value={d.value ?? 0} aria-label={`${say(d.label)}: ${d.value === null ? say('not recorded') : say('{{value}} out of 100', { value: d.value })}`} /></div>)}<p className="text-xs leading-5 text-muted-foreground">{say('Higher values mean better reported wellbeing in every area, including lower stress. The overall score uses all five areas with the weights shown. Historical averages use recorded days only. Dates use UTC.')}</p></div>
      <div className="space-y-3 border-t border-border pt-5"><h3 className="font-display text-xl">{say('Your weekly wellbeing review')}</h3><p className="text-sm leading-6 text-muted-foreground">{rolling === null ? say('A weekly review needs complete wellbeing check-ins.') : say('Days this week with all five ratings: {{number}}. Average {{average}}/100.', { number: week.filter(d => d.score !== null).length, average: rolling })}</p>{observations.length ? <ul className="space-y-2 text-sm leading-6">{observations.map(s => <li key={s}>{s}</li>)}</ul> : <p className="text-sm text-muted-foreground">{say('Changes appear after at least three rated days in this week and the previous week.')}</p>}{associations.map(s => <p key={s} className="text-sm leading-6 text-muted-foreground">{s}</p>)}<p className="text-sm text-muted-foreground">{say('Ratings alone cannot explain what affected you or what helped. Your written entries stay in Your life, where observations need repeated evidence.')}</p>{!clientId && <Button variant="ghost" asChild><Link to={withReturnRoute('/moments/capture', origin)}>{say('Reflect on what affected you')} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>}</div>
      <details className="border-t border-border pt-4"><summary className="cursor-pointer font-medium">{say('Daily score history')}</summary><div className="mt-3 max-h-72 overflow-auto"><table className="w-full text-left text-sm"><caption className="sr-only">{say('Recorded wellbeing ratings by date')}</caption><thead><tr><th className="py-2">{say('Date')}</th><th className="py-2">{say('Score /100')}</th><th className="py-2">{say('Complete check-ins')}</th></tr></thead><tbody>{current.slice().reverse().filter(d => d.score !== null || Object.values(d.dimensions).some(v => v !== null)).map(d => <tr key={d.date} className="border-t border-border"><td className="py-2">{d.date}</td><td>{d.score ?? say('Incomplete')}</td><td>{d.entries}</td></tr>)}</tbody></table></div></details>
    </>}
    {support.length > 0 && <div className="space-y-3 border-t border-border pt-4"><h3 className="font-display text-lg">{say('Optional support')}</h3>{support.map(d => <div key={d.key} className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm">{say(WELLBEING_SUPPORT[d.key].reason)}</p><p className="text-xs text-muted-foreground">{say('Based on your ratings for: {{area}}', { area: say(d.label) })}</p></div><Button variant="outline" asChild><Link to={withReturnRoute(WELLBEING_SUPPORT[d.key].href, origin)}>{say(WELLBEING_SUPPORT[d.key].title)}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div>)}<Button variant="ghost" asChild><Link to="/focus/steps">{say("Today's Focus")}</Link></Button><Button variant="ghost" asChild><Link to="/my-therapist">{say('Therapist support')}</Link></Button><p className="text-xs text-muted-foreground">{say('Personalised suggestions can be turned off in Settings.')}</p></div>}
  </section>;
}
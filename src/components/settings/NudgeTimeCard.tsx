import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const OPTIONS = [
  { value: 'morning', label: 'Morning (around 9 AM)' },
  { value: 'lunchtime', label: 'Lunchtime (around 1 PM)' },
  { value: 'evening', label: 'Evening (around 7 PM)' },
  { value: 'off', label: '\'Off. don\'t nudge me' },
];

export function NudgeTimeCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [value, setValue] = useState<string>('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('preferred_nudge_time' as any)
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        setValue((data as any)?.preferred_nudge_time ?? '');
        setLoaded(true);
      });
  }, [user]);

  const handleChange = async (next: string) => {
    setValue(next);
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ preferred_nudge_time: next } as any)
      .eq('id', user.id);
    if (error) toast({ title: 'Could not save', description: error.message, variant: 'destructive' });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Preferred nudge time
        </CardTitle>
        <CardDescription>
          When should we tap you on the shoulder? Friction kills check in rates, so we keep it to one gentle nudge a day.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Label className="text-sm mb-2 block">Send my daily nudge in the…</Label>
        <Select value={value} onValueChange={handleChange} disabled={!loaded}>
          <SelectTrigger>
            <SelectValue placeholder="Pick a time" />
          </SelectTrigger>
          <SelectContent>
            {OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  );
}

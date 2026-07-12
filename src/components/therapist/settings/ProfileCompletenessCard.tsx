import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

const CHECKS: { key: string; label: string; check: (p: any) => boolean }[] = [
  { key: 'name', label: 'Add your name', check: (p) => !!(p.nickname || p.public_display_name) },
  { key: 'avatar', label: 'Add a professional headshot', check: (p) => !!p.therapist_avatar_url },
  { key: 'title', label: 'Add your professional title', check: (p) => !!p.professional_title },
  { key: 'license', label: 'Add your registration / licence number', check: (p) => !!p.license_number },
  { key: 'years', label: 'Add years of experience', check: (p) => p.years_experience != null },
  { key: 'specialties', label: 'Add at least one specialty', check: (p) => (p.therapist_specialties || []).length > 0 },
  { key: 'modalities', label: 'Add at least one therapeutic modality', check: (p) => (p.therapist_modalities || []).length > 0 },
  { key: 'languages', label: 'Add languages spoken', check: (p) => (p.therapist_languages || []).length > 0 },
  { key: 'formats', label: 'Choose session formats (online / in person)', check: (p) => (p.session_formats || []).length > 0 },
  { key: 'country', label: 'Add your country', check: (p) => !!p.country },
  { key: 'timezone', label: 'Add your timezone', check: (p) => !!p.timezone },
  { key: 'rate', label: 'Set your hourly rate', check: (p) => p.therapist_hourly_rate != null },
  { key: 'bio', label: 'Write a professional bio (150+ chars)', check: (p) => (p.therapist_bio || '').length >= 150 },
  { key: 'who', label: 'Describe who you work best with', check: (p) => !!p.who_i_work_with },
  { key: 'availability', label: 'Add an availability summary', check: (p) => !!p.availability_summary },
];

export function ProfileCompletenessCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [publishing, setPublishing] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(data);
  };
  useEffect(() => { load(); }, [user]);

  if (!profile) return null;

  const done = CHECKS.filter((c) => c.check(profile));
  const missing = CHECKS.filter((c) => !c.check(profile));
  const score = profile.profile_completeness ?? Math.round((done.length / CHECKS.length) * 100);
  const isPublished = profile.profile_status === 'published';
  const canPublish = missing.length === 0;

  const togglePublish = async () => {
    setPublishing(true);
    const { error } = await supabase.from('profiles')
      .update({ profile_status: isPublished ? 'draft' : 'published' })
      .eq('id', user!.id);
    setPublishing(false);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: isPublished ? 'Profile unpublished' : 'Profile published', description: isPublished ? 'You are no longer visible in the directory.' : 'You are now discoverable in the therapist directory.' });
    load();
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Sparkles className="h-4 w-4 text-primary" />
          Profile completeness
          <Badge variant={isPublished ? 'default' : 'secondary'} className="ml-auto">
            {isPublished ? 'Published' : 'Draft'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-2xl font-bold">{score}%</span>
            <span className="text-xs text-muted-foreground">{done.length} / {CHECKS.length} complete</span>
          </div>
          <Progress value={score} className="h-2" />
        </div>

        {missing.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Complete these to improve visibility</p>
            <ul className="space-y-1.5">
              {missing.map((m) => (
                <li key={m.key} className="flex items-center gap-2 text-sm">
                  <Circle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="text-muted-foreground">{m.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {done.length > 0 && (
          <details className="text-sm">
            <summary className="text-xs text-muted-foreground cursor-pointer">Completed ({done.length})</summary>
            <ul className="space-y-1.5 mt-2">
              {done.map((m) => (
                <li key={m.key} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="text-foreground">{m.label}</span>
                </li>
              ))}
            </ul>
          </details>
        )}

        <div className="pt-2 border-t border-border">
          <Button
            className="w-full"
            variant={isPublished ? 'outline' : 'default'}
            disabled={!canPublish || publishing}
            onClick={togglePublish}
          >
            {publishing ? 'Working...' : isPublished ? 'Unpublish profile' : canPublish ? 'Publish profile' : `Complete ${missing.length} more to publish`}
          </Button>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Only published profiles appear in the therapist directory.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

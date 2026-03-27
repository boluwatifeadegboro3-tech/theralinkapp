import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Eye, Save, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

const PROMPTS = [
  { sense: 'See', emoji: '👁️', question: 'What do you see in your safe place?', placeholder: 'e.g., Warm sunlight through trees, a calm lake, soft colours...' },
  { sense: 'Hear', emoji: '👂', question: 'What do you hear?', placeholder: 'e.g., Birds singing, gentle wind, water flowing...' },
  { sense: 'Feel', emoji: '🤚', question: 'What do you feel on your skin?', placeholder: 'e.g., Warm breeze, soft grass under my feet, cosy blanket...' },
  { sense: 'Smell', emoji: '👃', question: 'What do you smell?', placeholder: 'e.g., Fresh rain, flowers, the ocean...' },
];

interface SafePlace {
  name: string;
  senses: Record<string, string>;
}

export function SafePlaceVisualization() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(0); // 0 = intro, 1-4 = senses, 5 = summary
  const [place, setPlace] = useState<SafePlace>({ name: '', senses: {} });
  const [savedPlace, setSavedPlace] = useState<SafePlace | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadPlace();
  }, [user]);

  async function loadPlace() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('user_tool_entries')
      .select('entry_data')
      .eq('user_id', user.id)
      .eq('tool_type', 'safe_place')
      .order('created_at', { ascending: false })
      .limit(1);

    if (data?.[0]?.entry_data) {
      const stored = data[0].entry_data as any;
      setSavedPlace(stored);
      setPlace(stored);
    }
    setLoading(false);
  }

  async function savePlace() {
    if (!user) return;
    await supabase.from('user_tool_entries').insert([{
      user_id: user.id,
      tool_type: 'safe_place',
      entry_data: place as any,
    }]);
    setSavedPlace(place);
    toast({ title: 'Safe place saved', description: 'You can revisit this any time.' });
  }

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" /></div>;
  }

  // Quick recall view for saved place
  if (savedPlace && step === 0) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              Your Safe Place
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {savedPlace.name && (
              <p className="text-sm font-semibold text-foreground text-center italic">"{savedPlace.name}"</p>
            )}
            <div className="space-y-3">
              {PROMPTS.map(p => (
                <div key={p.sense} className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-0.5">{p.emoji} {p.sense}</p>
                  <p className="text-sm text-foreground">{savedPlace.senses[p.sense] || '—'}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center italic">Close your eyes and picture this place. Breathe slowly. You are safe here.</p>
            <Button variant="outline" size="sm" className="w-full" onClick={() => { setStep(1); setPlace({ name: '', senses: {} }); }}>
              Create a new safe place
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Build flow
  const currentPrompt = PROMPTS[step - 1];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" />
            Safe Place Visualization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (
            <div className="text-center space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                Build a mental safe place you can return to whenever you feel overwhelmed. This guided exercise takes about 5 minutes.
              </p>
              <Button onClick={() => setStep(1)}>
                Begin <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}

          {step >= 1 && step <= 4 && currentPrompt && (
            <div className="space-y-4">
              <div className="text-center">
                <span className="text-2xl">{currentPrompt.emoji}</span>
                <p className="text-sm font-semibold mt-2">{currentPrompt.question}</p>
                <p className="text-xs text-muted-foreground">Step {step} of 4</p>
              </div>
              <Textarea
                placeholder={currentPrompt.placeholder}
                value={place.senses[currentPrompt.sense] || ''}
                onChange={e => setPlace(prev => ({ ...prev, senses: { ...prev.senses, [currentPrompt.sense]: e.target.value } }))}
                className="text-sm min-h-[80px]"
              />
              <div className="flex gap-2">
                {step > 1 && <Button variant="outline" onClick={() => setStep(s => s - 1)}>Back</Button>}
                <Button className="flex-1" onClick={() => setStep(s => s + 1)}>
                  {step < 4 ? 'Next' : 'Review'}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <p className="text-sm text-center font-medium">Your safe place</p>
              <div className="space-y-2">
                {PROMPTS.map(p => (
                  <div key={p.sense} className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs font-medium text-muted-foreground">{p.emoji} {p.sense}</p>
                    <p className="text-sm text-foreground">{place.senses[p.sense] || '—'}</p>
                  </div>
                ))}
              </div>
              <Button onClick={savePlace} className="w-full">
                <Save className="h-4 w-4 mr-2" />
                Save my safe place
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

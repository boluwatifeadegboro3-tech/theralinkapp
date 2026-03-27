import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ZONES = [
  {
    name: 'Hyperarousal',
    position: 'Above the window',
    description: 'Too activated — fight/flight mode',
    signs: ['Anxiety, panic, rage', 'Racing thoughts', 'Hypervigilance', 'Difficulty sleeping'],
    color: 'bg-red-100 border-red-300 text-red-800',
    regulation: 'Grounding, slow breathing, cold water (TIPP)',
  },
  {
    name: 'Window of Tolerance',
    position: 'Optimal zone',
    description: 'Regulated — able to think, feel, and function',
    signs: ['Can process emotions', 'Thinking clearly', 'Connected to body', 'Present in the moment'],
    color: 'bg-green-100 border-green-300 text-green-800',
    regulation: 'This is where you want to be — the goal of regulation skills',
  },
  {
    name: 'Hypoarousal',
    position: 'Below the window',
    description: 'Shutdown — freeze/collapse mode',
    signs: ['Numbness, flatness', 'Disconnection, dissociation', 'Feeling "foggy"', 'Lack of energy or motivation'],
    color: 'bg-blue-100 border-blue-300 text-blue-800',
    regulation: 'Movement, sensory stimulation, temperature change',
  },
];

export function WindowOfToleranceExplainer() {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">The Window of Tolerance</CardTitle>
          <p className="text-sm text-muted-foreground">
            Your nervous system has a "window" where you can cope with stress. Outside this window, you become dysregulated.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Visual zones */}
          {ZONES.map((zone) => (
            <div key={zone.name} className={`rounded-xl border-2 p-4 ${zone.color}`}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-bold">{zone.name}</p>
                <span className="text-xs opacity-70">{zone.position}</span>
              </div>
              <p className="text-xs mb-2">{zone.description}</p>
              <div className="grid grid-cols-2 gap-1">
                {zone.signs.map((sign) => (
                  <p key={sign} className="text-xs opacity-80">• {sign}</p>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-current/10">
                <p className="text-xs font-medium">↳ {zone.regulation}</p>
              </div>
            </div>
          ))}

          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">Key takeaway</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Trauma, stress, and sleep deprivation all narrow your window. Therapy, regulation skills, and self-care widen it. The goal isn't to never leave your window — it's to get back faster.
                </p>
              </div>
            </div>
          </div>

          <Button variant="outline" size="sm" className="w-full" onClick={() => navigate('/emergency-calm')}>
            Try breathing & grounding exercises →
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

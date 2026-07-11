import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Battery, BatteryLow, BatteryFull } from 'lucide-react';

interface CapacitySelectorProps {
  onSelect: (capacity: 'low' | 'medium' | 'high') => void;
}

export function CapacitySelector({ onSelect }: CapacitySelectorProps) {
  return (
    <Card className="animate-scale-in">
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-lg font-medium">How much capacity do you have right now?</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">There's no wrong answer. Be honest with yourself.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          variant="outline"
          className="w-full h-auto py-4 flex items-center gap-4 hover:bg-accent/50 hover:border-primary/30"
          onClick={() => onSelect('low')}
        >
          <BatteryLow className="h-6 w-6 text-amber-500" />
          <div className="text-left flex-1">
            <p className="font-medium">Low</p>
            <p className="text-sm text-muted-foreground">Today feels heavy. That's okay.</p>
          </div>
        </Button>
        
        <Button
          variant="outline"
          className="w-full h-auto py-4 flex items-center gap-4 hover:bg-accent/50 hover:border-primary/30"
          onClick={() => onSelect('medium')}
        >
          <Battery className="h-6 w-6 text-blue-500" />
          <div className="text-left flex-1">
            <p className="font-medium">Medium</p>
            <p className="text-sm text-muted-foreground">I can manage something small.</p>
          </div>
        </Button>
        
        <Button
          variant="outline"
          className="w-full h-auto py-4 flex items-center gap-4 hover:bg-accent/50 hover:border-primary/30"
          onClick={() => onSelect('high')}
        >
          <BatteryFull className="h-6 w-6 text-green-500" />
          <div className="text-left flex-1">
            <p className="font-medium">High</p>
            <p className="text-sm text-muted-foreground">I'm ready to engage more fully.</p>
          </div>
        </Button>
      </CardContent>
    </Card>
  );
}

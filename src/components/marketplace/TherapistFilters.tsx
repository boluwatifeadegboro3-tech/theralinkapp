import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

const SPECIALTIES = [
  'Anxiety & Stress',
  'Depression',
  'Trauma & PTSD',
  'Relationships',
  'Self-Esteem',
  'Burnout & Work',
  'Grief & Loss',
  'LGBTQ+ Support',
  'Addiction',
  'Eating Disorders',
  'OCD',
  'Anger Management',
];

interface TherapistFiltersProps {
  selectedSpecialties: string[];
  onSpecialtiesChange: (specialties: string[]) => void;
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  onClose: () => void;
}

export function TherapistFilters({
  selectedSpecialties,
  onSpecialtiesChange,
  priceRange,
  onPriceRangeChange,
  onClose,
}: TherapistFiltersProps) {
  const toggleSpecialty = (specialty: string) => {
    if (selectedSpecialties.includes(specialty)) {
      onSpecialtiesChange(selectedSpecialties.filter(s => s !== specialty));
    } else {
      onSpecialtiesChange([...selectedSpecialties, specialty]);
    }
  };

  const clearFilters = () => {
    onSpecialtiesChange([]);
    onPriceRangeChange([0, 200]);
  };

  return (
    <Card className="mt-4 animate-fade-in">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear all
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Specialties */}
        <div className="space-y-3">
          <Label>Specialties</Label>
          <div className="flex flex-wrap gap-2">
            {SPECIALTIES.map((specialty) => (
              <Badge
                key={specialty}
                variant={selectedSpecialties.includes(specialty) ? 'default' : 'outline'}
                className="cursor-pointer transition-colors"
                onClick={() => toggleSpecialty(specialty)}
              >
                {specialty}
              </Badge>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <Label>Price Range (per session)</Label>
            <span className="text-sm text-muted-foreground">
              £{priceRange[0]} - £{priceRange[1]}
            </span>
          </div>
          <Slider
            value={priceRange}
            onValueChange={(value) => onPriceRangeChange(value as [number, number])}
            max={200}
            min={0}
            step={10}
            className="py-4"
          />
        </div>

        <Button variant="hero" className="w-full" onClick={onClose}>
          Apply Filters
        </Button>
      </CardContent>
    </Card>
  );
}

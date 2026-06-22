import { Check } from 'lucide-react';

interface Props {
  items: string[];
}

export function OutcomesList({ items }: Props) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Check className="h-3.5 w-3.5" />
          </span>
          <span className="text-foreground leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

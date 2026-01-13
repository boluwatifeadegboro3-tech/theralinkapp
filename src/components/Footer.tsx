import { Lock, Calendar, ThumbsUp, Smile } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TheralinkLogo } from '@/components/TheralinkLogo';

export function Footer() {
  const reassurances = [
    { icon: Lock, text: "Private and secure" },
    { icon: Calendar, text: "Cancel anytime" },
    { icon: ThumbsUp, text: "No judgment" },
    { icon: Smile, text: "No pressure" },
  ];

  return (
    <footer className="border-t border-border bg-card py-8 mt-auto">
      <div className="container mx-auto px-4">
        {/* Reassurance badges */}
        <div className="flex flex-wrap justify-center gap-4 mb-6">
          {reassurances.map((item) => (
            <div key={item.text} className="flex items-center gap-2 text-sm text-muted-foreground">
              <item.icon className="h-4 w-4 text-primary" />
              <span>{item.text}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-semibold text-foreground">THERALINK</span>
          </div>
          
          <p className="text-sm text-muted-foreground text-center max-w-xl">
            THERALINK is a self-help and peer-support platform. It does not provide medical care or emergency services.
          </p>
          
          <div className="flex gap-4 text-sm">
            <Link to="/get-help" className="text-muted-foreground hover:text-primary transition-colors">
              Get Help
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

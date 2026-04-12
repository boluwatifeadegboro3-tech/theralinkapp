import { Lock, Calendar, ThumbsUp, Smile } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TheralinkLogo } from '@/components/TheralinkLogo';

export function Footer() {
  const reassurances = [
    { icon: Lock, text: "Private and secure" },
    { icon: Calendar, text: "Cancel anytime" },
    { icon: ThumbsUp, text: "No judgment" },
    { icon: Smile, text: "No pressure" }
  ];

  return (
    <footer className="border-t border-border bg-card/50 py-10 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Brand — centered */}
          <div className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-semibold text-foreground tracking-wide">THERALINK</span>
          </div>

          {/* Reassurances */}
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
            {reassurances.map((item, index) => (
              <div key={index} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <item.icon className="h-4 w-4" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <Link to="/become-therapist" className="hover:text-primary transition-colors">
              For Therapists
            </Link>
            <span className="text-border">|</span>
            <Link to="/get-help" className="hover:text-primary transition-colors">
              Get Help
            </Link>
            <span className="text-border">|</span>
            <Link to="/privacy-policy" className="hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <span className="text-border">|</span>
            <Link to="/terms" className="hover:text-primary transition-colors">
              Terms
            </Link>
            <span className="text-border">|</span>
            <Link to="/contact" className="hover:text-primary transition-colors">
              Contact
            </Link>
            <span className="text-border">|</span>
            <Link to="/dpa" className="hover:text-primary transition-colors">
              DPA
            </Link>
            <span className="text-border">|</span>
            <Link to="/safeguarding" className="hover:text-primary transition-colors">
              Safeguarding
            </Link>
            <span className="text-border">|</span>
            <Link to="/acceptable-use" className="hover:text-primary transition-colors">
              Acceptable Use
            </Link>
            <span className="text-border">|</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-border bg-card py-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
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
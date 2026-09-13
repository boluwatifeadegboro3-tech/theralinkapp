import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** "Back to Home" button shared by the standalone legal/policy pages. */
export function BackToHomeLink() {
  return (
    <Button variant="ghost" size="sm" asChild>
      <Link to="/"><ArrowLeft className="h-4 w-4 mr-1" />Back to Home</Link>
    </Button>
  );
}

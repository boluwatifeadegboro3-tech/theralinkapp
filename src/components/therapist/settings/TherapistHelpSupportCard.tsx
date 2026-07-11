import { LifeBuoy, Mail, BookOpen, MessageSquare, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';

export function TherapistHelpSupportCard() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <LifeBuoy className="h-4 w-4 text-primary" /> Help &amp; support
      </h3>
      <div className="space-y-2">
        <a
          href="mailto:info@theralinkapp.me"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          <Mail className="h-4 w-4 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Email support</p>
            <p className="text-xs text-muted-foreground">info@theralinkapp.me — we reply within one business day</p>
          </div>
        </a>
        <a
          href="/contact"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          <MessageSquare className="h-4 w-4 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Contact form</p>
            <p className="text-xs text-muted-foreground">Send us a message with attachments.</p>
          </div>
        </a>
        <a
          href="/legal/therapist-agreement"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          <BookOpen className="h-4 w-4 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Therapist agreement</p>
            <p className="text-xs text-muted-foreground">Your terms of practice on Theralink.</p>
          </div>
        </a>
      </div>
      <div className="pt-2 border-t border-border">
        <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-muted-foreground">
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </Button>
      </div>
    </div>
  );
}

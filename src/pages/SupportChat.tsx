import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SupportChatContainer } from '@/components/support';
import { useAuth } from '@/lib/auth';

export default function SupportChat() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top navigation */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Link>
          </Button>
          
          <Button variant="outline" size="sm" asChild>
            <Link to="/get-help">
              <Shield className="w-4 h-4 mr-2" />
              Crisis Resources
            </Link>
          </Button>
        </div>
      </header>

      {/* Main chat area */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold mb-1">Talk It Through</h1>
          <p className="text-muted-foreground text-sm">
            Share what's on your mind. I'm here to help you process and cope.
          </p>
        </div>

        <SupportChatContainer />
      </main>

      {/* Footer disclaimer */}
      <footer className="border-t border-border bg-muted/30">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <p className="text-[11px] text-muted-foreground text-center">
            This supportive companion is not a replacement for professional mental health care. 
            If you're experiencing a crisis, please contact a mental health professional or call 988.
          </p>
        </div>
      </footer>
    </div>
  );
}

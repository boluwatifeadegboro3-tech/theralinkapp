import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Unsubscribe() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/unsubscribe-reengagement?token=${encodeURIComponent(token)}`;
    fetch(url)
      .then(r => {
        if (r.ok) setStatus('success');
        else setStatus('error');
      })
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl border border-border bg-card shadow-sm">
        {status === 'loading' && (
          <>
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">Processing...</h1>
            <p className="text-muted-foreground">Just a moment.</p>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">You're unsubscribed</h1>
            <p className="text-muted-foreground">
              You won't receive reminder emails from Theralink anymore. You can always come back whenever you're ready.
            </p>
            <Button asChild>
              <Link to="/">Go to Theralink</Link>
            </Button>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle className="w-12 h-12 text-destructive mx-auto" />
            <h1 className="text-xl font-semibold text-foreground">Invalid link</h1>
            <p className="text-muted-foreground">
              This unsubscribe link is invalid or has expired. Please contact us at info@theralinkapp.me if you need help.
            </p>
            <Button variant="outline" asChild>
              <Link to="/">Go to Theralink</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

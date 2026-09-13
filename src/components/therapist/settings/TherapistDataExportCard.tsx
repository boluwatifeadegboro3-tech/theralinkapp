import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function TherapistDataExportCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const db = supabase as any;
      const grab = (table: string, col: string) => db.from(table).select('*').eq(col, user.id);
      const [profile, application, credentials, clients, invitations, notes, sessions, availability, subscription] = await Promise.all([
        db.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        grab('therapist_applications', 'user_id').maybeSingle(),
        grab('therapist_credentials', 'user_id'),
        grab('therapist_clients', 'therapist_user_id'),
        grab('client_invitations', 'therapist_user_id'),
        grab('therapist_session_notes', 'therapist_user_id'),
        grab('therapist_client_video_sessions', 'therapist_user_id'),
        grab('therapist_availability_slots', 'therapist_user_id'),
        grab('therapist_subscriptions', 'therapist_id').maybeSingle(),
      ]);

      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 18;
      const usableW = pageW - margin * 2;
      let y = margin;

      const ensureSpace = (needed: number) => {
        if (y + needed > pageH - margin) {
          doc.addPage();
          y = margin;
        }
      };

      const writeHeading = (text: string) => {
        ensureSpace(12);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(30, 30, 30);
        doc.text(text, margin, y);
        y += 6;
        doc.setDrawColor(210);
        doc.line(margin, y, margin + usableW, y);
        y += 4;
      };

      const writeBody = (text: string) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(55, 55, 55);
        const lines = doc.splitTextToSize(text, usableW);
        for (const line of lines) {
          ensureSpace(5);
          doc.text(line, margin, y);
          y += 4.6;
        }
      };

      const writeSection = (title: string, value: any) => {
        writeHeading(title);
        if (value == null || (Array.isArray(value) && value.length === 0)) {
          writeBody('No records.');
        } else {
          writeBody(JSON.stringify(value, null, 2));
        }
        y += 3;
      };

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(20, 20, 20);
      doc.text('Theralink. Data Export', margin, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(120);
      doc.text(`Exported ${new Date().toLocaleString()}`, margin, y);
      y += 4;
      doc.text(`Account: ${user.email ?? user.id}`, margin, y);
      y += 8;

      writeSection('Profile', profile.data);
      writeSection('Therapist Application', application.data);
      writeSection('Credentials', credentials.data);
      writeSection('Clients', clients.data);
      writeSection('Client Invitations', invitations.data);
      writeSection('Session Notes', notes.data);
      writeSection('Video Sessions', sessions.data);
      writeSection('Availability Slots', availability.data);
      writeSection('Subscription', subscription.data);

      doc.save(`theralink-data-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({ title: 'Export ready', description: 'Your data has been downloaded as PDF.' });
    } catch (e: any) {
      toast({ title: 'Export failed', description: e.message ?? 'Please try again.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Download className="h-4 w-4 text-primary" /> Download my data
      </h3>
      <p className="text-xs text-muted-foreground">
        A human-readable PDF export of your profile, credentials, clients, invitations, session notes, video sessions, availability, and subscription.
      </p>
      <Button size="sm" variant="outline" onClick={handleExport} disabled={busy}>
        {busy ? 'Preparing…' : 'Download PDF'}
      </Button>
    </div>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { pdfDateLanguage, pdfT } from '@/lib/pdfWords';

export function TherapistDataExportCard() {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const db = supabase as any;
      const grab = (table: string, col: string) => db.from(table).select('*').eq(col, user.id);
      // therapist_clients is needed up front: therapist_client_video_sessions
      // has no therapist id column of its own, only therapist_client_id, so
      // its rows have to be looked up via this table's ids.
      const clients = await grab('therapist_clients', 'therapist_user_id');
      const clientIds: string[] = (clients.data ?? []).map((c: { id: string }) => c.id);
      const [profile, application, credentials, invitations, notes, sessions, availability, subscription] = await Promise.all([
        db.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        grab('therapist_applications', 'user_id').maybeSingle(),
        grab('therapist_credentials', 'user_id'),
        grab('client_invitations', 'therapist_user_id'),
        grab('therapist_session_notes', 'therapist_id'),
        clientIds.length > 0
          ? db.from('therapist_client_video_sessions').select('*').in('therapist_client_id', clientIds)
          : Promise.resolve({ data: [] }),
        grab('therapist_availability_slots', 'therapist_id'),
        grab('therapist_subscriptions', 'therapist_id').maybeSingle(),
      ]);

      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const words = pdfT(t);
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
          writeBody(words('therapistDataExportCard.pdf.noRecords'));
        } else {
          writeBody(JSON.stringify(value, null, 2));
        }
        y += 3;
      };

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(20, 20, 20);
      doc.text(words('therapistDataExportCard.pdf.title'), margin, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(120);
      doc.text(words('therapistDataExportCard.pdf.exported', { date: new Date().toLocaleString(pdfDateLanguage()) }), margin, y);
      y += 4;
      doc.text(words('therapistDataExportCard.pdf.account', { account: user.email ?? user.id }), margin, y);
      y += 8;

      writeSection(words('therapistDataExportCard.pdf.sections.profile'), profile.data);
      writeSection(words('therapistDataExportCard.pdf.sections.application'), application.data);
      writeSection(words('therapistDataExportCard.pdf.sections.credentials'), credentials.data);
      writeSection(words('therapistDataExportCard.pdf.sections.clients'), clients.data);
      writeSection(words('therapistDataExportCard.pdf.sections.invitations'), invitations.data);
      writeSection(words('therapistDataExportCard.pdf.sections.sessionNotes'), notes.data);
      writeSection(words('therapistDataExportCard.pdf.sections.videoSessions'), sessions.data);
      writeSection(words('therapistDataExportCard.pdf.sections.availability'), availability.data);
      writeSection(words('therapistDataExportCard.pdf.sections.subscription'), subscription.data);

      doc.save(`theralink-data-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({ title: t('therapistDataExportCard.exportReadyTitle'), description: t('therapistDataExportCard.exportReadyDesc') });
    } catch (e: any) {
      toast({ title: t('therapistDataExportCard.exportFailedTitle'), description: e.message ?? t('therapistDataExportCard.exportFailedDesc'), variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
    <CardContent className="p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Download className="h-4 w-4 text-primary" /> {t('therapistDataExportCard.downloadMyData')}
      </h3>
      <p className="text-xs text-muted-foreground">
        {t('therapistDataExportCard.description')}
      </p>
      <Button size="sm" variant="outline" onClick={handleExport} disabled={busy}>
        {busy ? t('therapistDataExportCard.preparing') : t('therapistDataExportCard.downloadPdf')}
      </Button>
    </CardContent>
    </Card>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { pdfDateLanguage, pdfT } from '@/lib/pdfWords';

/**
 * Lets a client exercise the data-portability right the Privacy Policy
 * already claims they have — until this existed, only therapists could
 * export their own data (their practice records). RLS already scopes every
 * one of these tables to the signed-in user, so this reads client-side
 * exactly like TherapistDataExportCard does, no edge function needed.
 */
export function ClientDataExportCard() {
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const grab = (table: string) => supabase.from(table as never).select('*').eq('user_id', user.id);

      const [profile, checkIns, assessments, focusRecs, actions, toolEntries] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        grab('check_ins').order('created_at', { ascending: false }),
        grab('clinical_assessments').order('created_at', { ascending: false }),
        grab('focus_recommendations').order('focus_date', { ascending: false }),
        grab('action_completions').order('completed_at', { ascending: false }),
        grab('user_tool_entries').order('created_at', { ascending: false }),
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

      const writeSection = (title: string, value: unknown) => {
        writeHeading(title);
        if (value == null || (Array.isArray(value) && value.length === 0)) {
          writeBody(words('clientDataExportCard.pdf.noRecords'));
        } else {
          writeBody(JSON.stringify(value, null, 2));
        }
        y += 3;
      };

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(20, 20, 20);
      doc.text(words('clientDataExportCard.pdf.title'), margin, y);
      y += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(120);
      doc.text(words('clientDataExportCard.pdf.exported', { date: new Date().toLocaleString(pdfDateLanguage()) }), margin, y);
      y += 4;
      doc.text(words('clientDataExportCard.pdf.account', { account: user.email ?? user.id }), margin, y);
      y += 8;

      writeSection(words('clientDataExportCard.pdf.sections.profile'), profile.data);
      writeSection(words('clientDataExportCard.pdf.sections.checkIns'), checkIns.data);
      writeSection(words('clientDataExportCard.pdf.sections.assessments'), assessments.data);
      writeSection(words('clientDataExportCard.pdf.sections.focusRecommendations'), focusRecs.data);
      writeSection(words('clientDataExportCard.pdf.sections.actionCompletions'), actions.data);
      writeSection(words('clientDataExportCard.pdf.sections.toolEntries'), toolEntries.data);

      doc.save(`theralink-data-${new Date().toISOString().split('T')[0]}.pdf`);

      toast({ title: t('clientDataExportCard.exportReadyTitle'), description: t('clientDataExportCard.exportReadyDesc') });
    } catch (e) {
      const message = e instanceof Error ? e.message : undefined;
      toast({ title: t('clientDataExportCard.exportFailedTitle'), description: message ?? t('clientDataExportCard.exportFailedDesc'), variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Download className="h-4 w-4 text-primary" /> {t('clientDataExportCard.downloadMyData')}
      </h3>
      <p className="text-xs text-muted-foreground">
        {t('clientDataExportCard.description')}
      </p>
      <Button size="sm" variant="outline" onClick={handleExport} disabled={busy}>
        {busy ? t('clientDataExportCard.preparing') : t('clientDataExportCard.downloadPdf')}
      </Button>
    </div>
  );
}

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import jsPDF from 'jspdf';

const EFFECTIVE_DATE = 'April 12, 2026';

function generatePDF() {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20;
  const usableW = pageW - margin * 2;
  let y = margin;
  const lineH = 6;

  const checkPage = (needed = 10) => {
    if (y + needed > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const write = (text: string, size = 10, bold = false) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, usableW) as string[];
    lines.forEach((line) => { checkPage(lineH); doc.text(line, margin, y); y += lineH; });
  };

  const heading = (title: string) => {
    checkPage(14); y += 4;
    doc.setFillColor(240, 240, 248);
    doc.rect(margin - 3, y - 5, usableW + 6, 9, 'F');
    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 120); doc.text(title, margin, y);
    doc.setTextColor(0, 0, 0); y += 7;
  };

  // Header
  doc.setFillColor(100, 80, 200);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setFontSize(18); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
  doc.text('THERALINK', margin, 12);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text('Data Processing Agreement — CONFIDENTIAL', margin, 20);
  doc.setTextColor(0, 0, 0); y = 36;

  write(`Effective Date: ${EFFECTIVE_DATE}`, 9);
  y += 6;

  heading('1. Parties');
  write('This Data Processing Agreement ("DPA") is entered into between:', 9);
  write('• The Therapist ("Data Controller") — the registered professional using Theralink to manage client relationships.', 9);
  write('• Theralink ("Data Processor") — the platform operated from the United Kingdom that processes personal data on the Controller\'s behalf.', 9);
  y += 4;

  heading('2. Definitions');
  write('"Personal Data", "Processing", "Data Subject", "Sub-processor", and "Supervisory Authority" have the meanings given in UK GDPR and the Data Protection Act 2018.', 9);
  y += 4;

  heading('3. Scope and Purpose');
  write('Theralink processes personal data solely for the purpose of providing the therapist portal, including: client relationship management, session notes, scheduling, outcome tracking, and AI-assisted session preparation.', 9);
  write('Data subjects include: clients of the therapist who are registered on the Theralink platform.', 9);
  write('Categories of data processed: name, email, mood check in data, journal entries, session notes, assessment scores, and therapist-client communications.', 9);
  y += 4;

  heading('4. Obligations of the Processor');
  write('Theralink shall:', 9);
  write('a) Process personal data only on documented instructions from the Controller, including transfers to third countries.', 9);
  write('b) Ensure persons authorised to process personal data are bound by confidentiality obligations.', 9);
  write('c) Implement appropriate technical and organisational measures per Article 32 UK GDPR, including:', 9);
  write('   • AES-256 encryption at rest and TLS 1.3 in transit', 9);
  write('   • Row-Level Security ensuring data isolation between therapists and clients', 9);
  write('   • Regular security assessments and access auditing', 9);
  write('d) Not engage another processor without prior written authorisation of the Controller.', 9);
  write('e) Assist the Controller in responding to data subject requests (access, rectification, erasure, portability).', 9);
  write('f) Delete or return all personal data upon termination, unless storage is required by law.', 9);
  write('g) Make available all information necessary to demonstrate compliance and allow for audits.', 9);
  y += 4;

  heading('5. Sub-processors');
  write('Theralink uses the following categories of sub-processors:', 9);
  write('• Cloud hosting infrastructure (data storage and compute)', 9);
  write('• Authentication services (identity verification)', 9);
  write('• AI model providers (session preparation — no data retained by provider)', 9);
  write('The Controller will be notified of any changes to sub-processors with 30 days\' notice.', 9);
  y += 4;

  heading('6. Data Breach Notification');
  write('Theralink shall notify the Controller without undue delay (and in any event within 72 hours) after becoming aware of a personal data breach, providing:', 9);
  write('• Nature of the breach including categories and approximate number of data subjects affected', 9);
  write('• Name and contact details of the data protection point of contact', 9);
  write('• Likely consequences of the breach', 9);
  write('• Measures taken or proposed to address the breach', 9);
  y += 4;

  heading('7. International Transfers');
  write('Where personal data is transferred outside the UK, Theralink ensures adequate safeguards are in place, including UK International Data Transfer Agreements or Standard Contractual Clauses as appropriate.', 9);
  y += 4;

  heading('8. Data Retention');
  write('Personal data is retained for the duration of the therapist\'s active account. Upon account closure or client disconnection, data is deleted within 90 days unless legal retention obligations apply.', 9);
  y += 4;

  heading('9. Governing Law');
  write('This DPA is governed by the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales.', 9);
  y += 4;

  heading('10. Contact');
  write('Data Protection queries: info@theralinkapp.me', 9);
  write('Location: United Kingdom', 9);

  // Footer on all pages
  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(`Theralink — Data Processing Agreement — Page ${i} of ${totalPages}`, pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
  }

  doc.save('Theralink_Data_Processing_Agreement.pdf');
}

export default function DataProcessingAgreement() {
  usePageMeta(PAGE_META.dpa);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/"><ArrowLeft className="h-4 w-4 mr-1" />Back to Home</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={generatePDF}>
            <Download className="h-4 w-4 mr-1" />Download PDF
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">Data Processing Agreement</h1>
              </div>
              <p className="text-sm text-muted-foreground">Effective Date: {EFFECTIVE_DATE}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Parties</h2>
              <p className="text-muted-foreground leading-relaxed">This Data Processing Agreement ("DPA") is entered into between:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><strong>The Therapist</strong> ("Data Controller") — the registered professional using Theralink to manage client relationships.</li>
                <li><strong>Theralink</strong> ("Data Processor") — the platform operated from the United Kingdom that processes personal data on the Controller's behalf.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. Definitions</h2>
              <p className="text-muted-foreground leading-relaxed">"Personal Data", "Processing", "Data Subject", "Sub-processor", and "Supervisory Authority" have the meanings given in <strong>UK GDPR</strong> and the <strong>Data Protection Act 2018</strong>.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. Scope and Purpose</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink processes personal data solely for the purpose of providing the therapist portal, including: client relationship management, session notes, scheduling, outcome tracking, and AI-assisted session preparation.</p>
              <p className="text-muted-foreground leading-relaxed"><strong>Data subjects:</strong> Clients of the therapist registered on the Theralink platform.</p>
              <p className="text-muted-foreground leading-relaxed"><strong>Categories of data:</strong> Name, email, mood check in data, journal entries, session notes, assessment scores, and therapist-client communications.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Obligations of the Processor</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink shall:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Process personal data only on documented instructions from the Controller.</li>
                <li>Ensure persons authorised to process personal data are bound by confidentiality obligations.</li>
                <li>Implement appropriate technical and organisational measures per Article 32 UK GDPR:
                  <ul className="list-disc pl-6 mt-1 space-y-1">
                    <li>AES-256 encryption at rest and TLS 1.3 in transit</li>
                    <li>Row-Level Security ensuring data isolation between therapists and clients</li>
                    <li>Regular security assessments and access auditing</li>
                  </ul>
                </li>
                <li>Not engage another processor without prior written authorisation.</li>
                <li>Assist the Controller in responding to data subject requests (access, rectification, erasure, portability).</li>
                <li>Delete or return all personal data upon termination, unless storage is required by law.</li>
                <li>Make available all information necessary to demonstrate compliance and allow for audits.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Sub-processors</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink uses the following categories of sub-processors:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Cloud hosting infrastructure (data storage and compute)</li>
                <li>Authentication services (identity verification)</li>
                <li>AI model providers (session preparation — no data retained by provider)</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">The Controller will be notified of any changes to sub-processors with <strong>30 days' notice</strong>.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. Data Breach Notification</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink shall notify the Controller <strong>without undue delay</strong> (and within 72 hours) after becoming aware of a personal data breach, providing:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Nature of the breach including categories and approximate number of data subjects affected</li>
                <li>Contact details of the data protection point of contact</li>
                <li>Likely consequences of the breach</li>
                <li>Measures taken or proposed to address the breach</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. International Transfers</h2>
              <p className="text-muted-foreground leading-relaxed">Where personal data is transferred outside the UK, Theralink ensures adequate safeguards are in place, including UK International Data Transfer Agreements or Standard Contractual Clauses as appropriate.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">8. Data Retention</h2>
              <p className="text-muted-foreground leading-relaxed">Personal data is retained for the duration of the therapist's active account. Upon account closure or client disconnection, data is deleted within <strong>90 days</strong> unless legal retention obligations apply.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">9. Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">This DPA is governed by the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">10. Contact</h2>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>Email: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline">info@theralinkapp.me</a></li>
                <li>Location: United Kingdom</li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

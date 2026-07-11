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
    if (y + needed > doc.internal.pageSize.getHeight() - margin) { doc.addPage(); y = margin; }
  };
  const write = (text: string, size = 10, bold = false) => {
    doc.setFontSize(size); doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, usableW) as string[];
    lines.forEach((line) => { checkPage(lineH); doc.text(line, margin, y); y += lineH; });
  };
  const heading = (title: string) => {
    checkPage(14); y += 4;
    doc.setFillColor(240, 240, 248); doc.rect(margin - 3, y - 5, usableW + 6, 9, 'F');
    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 120); doc.text(title, margin, y);
    doc.setTextColor(0, 0, 0); y += 7;
  };

  doc.setFillColor(100, 80, 200); doc.rect(0, 0, pageW, 28, 'F');
  doc.setFontSize(18); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
  doc.text('THERALINK', margin, 12);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text('Therapist Agreement', margin, 20);
  doc.setTextColor(0, 0, 0); y = 36;
  write(`Effective Date: ${EFFECTIVE_DATE}`, 9); y += 6;

  heading('1. Introduction');
  write('This Therapist Agreement ("Agreement") governs the relationship between Theralink and therapists ("you", "Therapist") who use the platform to manage client relationships and deliver therapeutic support.', 9);
  y += 4;

  heading('2. Eligibility and Credentials');
  write('By registering as a Therapist on Theralink, you confirm that:', 9);
  write('• You hold a recognised qualification in counselling, psychotherapy, or clinical psychology', 9);
  write('• You are a member of a relevant professional body (e.g. BACP, UKCP, BPS, HCPC)', 9);
  write('• You maintain professional indemnity insurance', 9);
  write('• You adhere to the ethical framework of your professional body', 9);
  write('• You are legally permitted to practise in your jurisdiction', 9);
  write('Theralink reserves the right to request evidence of credentials and to suspend accounts pending verification.', 9);
  y += 4;

  heading('3. Professional Conduct');
  write('You agree to:', 9);
  write('• Maintain appropriate professional boundaries with clients at all times', 9);
  write('• Provide services within your scope of competence', 9);
  write('• Respond to risk flags and safeguarding concerns promptly', 9);
  write('• Maintain confidentiality in accordance with your professional code and UK GDPR', 9);
  write('• Not use Theralink to solicit clients for services outside the platform in breach of these terms', 9);
  write('• Comply with Theralink\'s Safeguarding Policy and Acceptable Use Policy', 9);
  y += 4;

  heading('4. Data Responsibilities');
  write('As a Data Controller for your client data (per the Data Processing Agreement):', 9);
  write('• You are responsible for obtaining appropriate consent from clients', 9);
  write('• You must maintain your own records as required by your professional body', 9);
  write('• You must not export or store client data in unsecured locations', 9);
  write('• You must notify Theralink if you become aware of a data breach affecting your clients', 9);
  y += 4;

  heading('5. Clinical Responsibility');
  write('Theralink is a practice management and client support tool. Clinical responsibility for client care rests entirely with you. Theralink does not:', 9);
  write('• Provide clinical supervision', 9);
  write('• Make clinical decisions on your behalf', 9);
  write('• Guarantee the accuracy of AI-generated session preparation content', 9);
  write('• Accept liability for clinical outcomes', 9);
  y += 4;

  heading('6. AI-Assisted Features');
  write('Theralink offers AI-assisted session preparation and insights. You acknowledge that:', 9);
  write('• AI outputs are suggestions only and must be reviewed with professional judgment', 9);
  write('• AI-generated content does not constitute clinical advice', 9);
  write('• You are responsible for any clinical decisions made using AI-assisted information', 9);
  y += 4;

  heading('7. Peer Circle Moderation');
  write('If you moderate Peer Support Circles, you agree to:', 9);
  write('• Complete required safeguarding training', 9);
  write('• Follow the Circle moderation guidelines', 9);
  write('• Report safeguarding incidents via the moderation log', 9);
  write('• Maintain professional boundaries within group settings', 9);
  y += 4;

  heading('8. Fees and Payments');
  write('Therapist features on Theralink may be subject to subscription fees or per-client charges as outlined in the current pricing schedule. Theralink reserves the right to modify pricing with 30 days\' notice.', 9);
  y += 4;

  heading('9. Termination');
  write('Either party may terminate this Agreement with 30 days\' written notice. Upon termination:', 9);
  write('• Client relationships will be wound down in an orderly manner', 9);
  write('• Client data will be retained for 90 days then deleted (unless legal obligations require otherwise)', 9);
  write('• You must inform your clients of the transition', 9);
  y += 4;

  heading('10. Limitation of Liability');
  write('Theralink provides the platform "as is" and to the maximum extent permitted by law excludes liability for:', 9);
  write('• Clinical outcomes resulting from your use of the platform', 9);
  write('• Loss of data beyond reasonable technical safeguards', 9);
  write('• Actions or omissions of clients', 9);
  write('• Third-party service interruptions', 9);
  y += 4;

  heading('11. Governing Law');
  write('This Agreement is governed by the laws of England and Wales.', 9);
  y += 4;

  heading('12. Contact');
  write('Therapist support: info@theralinkapp.me', 9);

  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(`Theralink — Therapist Agreement — Page ${i} of ${totalPages}`, pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
  }
  doc.save('Theralink_Therapist_Agreement.pdf');
}

export default function TherapistAgreement() {
  usePageMeta(PAGE_META.therapistAgreement);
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
                <h1 className="text-3xl font-bold text-foreground">Therapist Agreement</h1>
              </div>
              <p className="text-sm text-muted-foreground">Effective Date: {EFFECTIVE_DATE}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Introduction</h2>
              <p className="text-muted-foreground leading-relaxed">This Therapist Agreement ("Agreement") governs the relationship between Theralink and therapists ("you", "Therapist") who use the platform to manage client relationships and deliver therapeutic support.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. Eligibility and Credentials</h2>
              <p className="text-muted-foreground leading-relaxed">By registering as a Therapist on Theralink, you confirm that:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>You hold a recognised qualification in counselling, psychotherapy, or clinical psychology</li>
                <li>You are a member of a relevant professional body (e.g. BACP, UKCP, BPS, HCPC)</li>
                <li>You maintain professional indemnity insurance</li>
                <li>You adhere to the ethical framework of your professional body</li>
                <li>You are legally permitted to practise in your jurisdiction</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">Theralink reserves the right to request evidence of credentials and to suspend accounts pending verification.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. Professional Conduct</h2>
              <p className="text-muted-foreground leading-relaxed">You agree to:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Maintain appropriate professional boundaries with clients at all times</li>
                <li>Provide services within your scope of competence</li>
                <li>Respond to risk flags and safeguarding concerns promptly</li>
                <li>Maintain confidentiality in accordance with your professional code and UK GDPR</li>
                <li>Not use Theralink to solicit clients for services outside the platform in breach of these terms</li>
                <li>Comply with Theralink's Safeguarding Policy and Acceptable Use Policy</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Data Responsibilities</h2>
              <p className="text-muted-foreground leading-relaxed">As a Data Controller for your client data (per the <Link to="/dpa" className="text-primary hover:underline">Data Processing Agreement</Link>):</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>You are responsible for obtaining appropriate consent from clients</li>
                <li>You must maintain your own records as required by your professional body</li>
                <li>You must not export or store client data in unsecured locations</li>
                <li>You must notify Theralink if you become aware of a data breach affecting your clients</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Clinical Responsibility</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink is a practice management and client support tool. <strong>Clinical responsibility for client care rests entirely with you.</strong> Theralink does not:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Provide clinical supervision</li>
                <li>Make clinical decisions on your behalf</li>
                <li>Guarantee the accuracy of AI-generated session preparation content</li>
                <li>Accept liability for clinical outcomes</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. AI-Assisted Features</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink offers AI-assisted session preparation and insights. You acknowledge that:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>AI outputs are suggestions only and must be reviewed with professional judgment</li>
                <li>AI-generated content does not constitute clinical advice</li>
                <li>You are responsible for any clinical decisions made using AI-assisted information</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. Peer Circle Moderation</h2>
              <p className="text-muted-foreground leading-relaxed">If you moderate Peer Support Circles, you agree to:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Complete required safeguarding training</li>
                <li>Follow the Circle moderation guidelines</li>
                <li>Report safeguarding incidents via the moderation log</li>
                <li>Maintain professional boundaries within group settings</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">8. Fees and Payments</h2>
              <p className="text-muted-foreground leading-relaxed">Therapist features on Theralink may be subject to subscription fees or per-client charges as outlined in the current pricing schedule. Theralink reserves the right to modify pricing with 30 days' notice.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">9. Termination</h2>
              <p className="text-muted-foreground leading-relaxed">Either party may terminate this Agreement with 30 days' written notice. Upon termination:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Client relationships will be wound down in an orderly manner</li>
                <li>Client data will be retained for 90 days then deleted (unless legal obligations require otherwise)</li>
                <li>You must inform your clients of the transition</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">10. Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink provides the platform "as is" and to the maximum extent permitted by law excludes liability for:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Clinical outcomes resulting from your use of the platform</li>
                <li>Loss of data beyond reasonable technical safeguards</li>
                <li>Actions or omissions of clients</li>
                <li>Third-party service interruptions</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">11. Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">This Agreement is governed by the laws of England and Wales.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">12. Contact</h2>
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

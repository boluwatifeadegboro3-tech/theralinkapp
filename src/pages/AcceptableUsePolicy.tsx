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
  doc.text('Acceptable Use Policy', margin, 20);
  doc.setTextColor(0, 0, 0); y = 36;
  write(`Effective Date: ${EFFECTIVE_DATE}`, 9); y += 6;

  heading('1. Purpose');
  write('This Acceptable Use Policy ("AUP") defines the rules and expectations for all users of the Theralink platform. It exists to maintain a safe, supportive, and professional environment for everyone.', 9);
  y += 4;

  heading('2. Scope');
  write('This policy applies to all users including individuals, therapists, moderators, and organisation administrators.', 9);
  y += 4;

  heading('3. Acceptable Use');
  write('You may use Theralink to:', 9);
  write('• Complete check ins, reflections, and journal entries for personal emotional regulation', 9);
  write('• Participate in Peer Support Circles in a respectful manner', 9);
  write('• Use guided tracks and skill library resources for self-development', 9);
  write('• Communicate with your therapist through the platform', 9);
  write('• Manage your therapy practice (therapists)', 9);
  y += 4;

  heading('4. Prohibited Conduct');
  write('You must not:', 9);
  write('• Use the platform to harass, bully, threaten, or intimidate other users', 9);
  write('\'• Share another user\'s personal information without consent', 9);
  write('• Post content promoting self-harm, violence, or illegal activities', 9);
  write('• Misrepresent your identity or professional credentials', 9);
  write('• Use the platform for commercial solicitation unrelated to therapeutic services', 9);
  write('\'• Attempt to access other users\' data or circumvent security measures', 9);
  write('• Use automated scripts, bots, or scrapers on the platform', 9);
  write('• Upload malicious files or code', 9);
  write('• Use AI features to generate harmful, misleading, or clinically dangerous content', 9);
  y += 4;

  heading('5. Peer Circle Conduct');
  write('Within Peer Support Circles, additional rules apply:', 9);
  write('• Respect confidentiality. do not share what others disclose outside the circle', 9);
  write('• Do not offer clinical advice if you are not a qualified professional', 9);
  write('• Follow moderator instructions', 9);
  write('• Use "I" statements and avoid confrontational language', 9);
  y += 4;

  heading('6. Content Standards');
  write('All content you create (journal entries, reflections, circle messages) must not contain:', 9);
  write('• Hate speech or discriminatory content', 9);
  write('• Explicit sexual content', 9);
  write('• Content that violates intellectual property rights', 9);
  write('• Spam or repetitive disruptive content', 9);
  y += 4;

  heading('7. Enforcement');
  write('Violations of this policy may result in:', 9);
  write('• A formal warning', 9);
  write('• Temporary suspension of account features', 9);
  write('• Removal from Peer Support Circles', 9);
  write('• Permanent account termination', 9);
  write('• Reporting to relevant authorities where legally required', 9);
  write('Theralink operates a three-strike system for non-critical violations. Serious violations (e.g. threats of violence, credential fraud) may result in immediate termination.', 9);
  y += 4;

  heading('8. Reporting Violations');
  write('If you witness a violation of this policy, report it to info@theralinkapp.me or through the in-app moderation reporting system. All reports are reviewed confidentially.', 9);
  y += 4;

  heading('9. Changes to This Policy');
  write('We may update this AUP periodically. Material changes will be communicated via the platform. Continued use constitutes acceptance of the updated policy.', 9);
  y += 4;

  heading('10. Contact');
  write('Email: info@theralinkapp.me', 9);
  write('Location: United Kingdom', 9);

  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(`Theralink. Acceptable Use Policy. Page ${i} of ${totalPages}`, pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
  }
  doc.save('Theralink_Acceptable_Use_Policy.pdf');
}

export default function AcceptableUsePolicy() {
  usePageMeta(PAGE_META.acceptableUse);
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
                <h1 className="text-3xl font-bold text-foreground">Acceptable Use Policy</h1>
              </div>
              <p className="text-sm text-muted-foreground">Effective Date: {EFFECTIVE_DATE}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Purpose</h2>
              <p className="text-muted-foreground leading-relaxed">This Acceptable Use Policy ("AUP") defines the rules and expectations for all users of the Theralink platform. It exists to maintain a safe, supportive, and professional environment for everyone.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. Scope</h2>
              <p className="text-muted-foreground leading-relaxed">This policy applies to all users including individuals, therapists, moderators, and organisation administrators.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. Acceptable Use</h2>
              <p className="text-muted-foreground leading-relaxed">You may use Theralink to:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Complete check ins, reflections, and journal entries for personal emotional regulation</li>
                <li>Participate in Peer Support Circles in a respectful manner</li>
                <li>Use guided tracks and skill library resources for self-development</li>
                <li>Communicate with your therapist through the platform</li>
                <li>Manage your therapy practice (therapists)</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Prohibited Conduct</h2>
              <p className="text-muted-foreground leading-relaxed">You must not:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Use the platform to harass, bully, threaten, or intimidate other users</li>
                <li>Share another user's personal information without consent</li>
                <li>Post content promoting self-harm, violence, or illegal activities</li>
                <li>Misrepresent your identity or professional credentials</li>
                <li>Use the platform for commercial solicitation unrelated to therapeutic services</li>
                <li>Attempt to access other users' data or circumvent security measures</li>
                <li>Use automated scripts, bots, or scrapers on the platform</li>
                <li>Upload malicious files or code</li>
                <li>Use AI features to generate harmful, misleading, or clinically dangerous content</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Peer Circle Conduct</h2>
              <p className="text-muted-foreground leading-relaxed">Within Peer Support Circles, additional rules apply:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Respect confidentiality — do not share what others disclose outside the circle</li>
                <li>Do not offer clinical advice if you are not a qualified professional</li>
                <li>Follow moderator instructions</li>
                <li>Use "I" statements and avoid confrontational language</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. Content Standards</h2>
              <p className="text-muted-foreground leading-relaxed">All content you create must not contain:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Hate speech or discriminatory content</li>
                <li>Explicit sexual content</li>
                <li>Content that violates intellectual property rights</li>
                <li>Spam or repetitive disruptive content</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. Enforcement</h2>
              <p className="text-muted-foreground leading-relaxed">Violations of this policy may result in:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>A formal warning</li>
                <li>Temporary suspension of account features</li>
                <li>Removal from Peer Support Circles</li>
                <li>Permanent account termination</li>
                <li>Reporting to relevant authorities where legally required</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">Theralink operates a <strong>three-strike system</strong> for non-critical violations. Serious violations (e.g. threats of violence, credential fraud) may result in immediate termination.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">8. Reporting Violations</h2>
              <p className="text-muted-foreground leading-relaxed">If you witness a violation, report it to <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline">info@theralinkapp.me</a> or through the in-app moderation reporting system. All reports are reviewed confidentially.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">9. Changes to This Policy</h2>
              <p className="text-muted-foreground leading-relaxed">We may update this AUP periodically. Material changes will be communicated via the platform. Continued use constitutes acceptance of the updated policy.</p>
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

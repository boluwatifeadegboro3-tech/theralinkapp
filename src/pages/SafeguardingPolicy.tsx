import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import jsPDF from 'jspdf';
import { CrisisSupport } from '@/components/shared/CrisisSupport';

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
  doc.text('Theralink', margin, 12);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text('Safeguarding Policy', margin, 20);
  doc.setTextColor(0, 0, 0); y = 36;
  write(`Effective Date: ${EFFECTIVE_DATE}`, 9); y += 6;

  heading('1. Purpose');
  write('This policy sets out Theralink\'s approach to safeguarding users who may be at risk of harm. Theralink is a structured support tool. not a crisis service. but we take our duty of care seriously.', 9);
  y += 4;

  heading('2. Scope');
  write('This policy applies to all users, therapists, moderators, and staff interacting with the Theralink platform.', 9);
  y += 4;

  heading('3. Automated Crisis Detection');
  write('Theralink implements automated monitoring to detect indicators of crisis:', 9);
  write('• Keywords and phrases associated with self-harm or suicidal ideation in check ins and journal entries', 9);
  write('• Persistent low mood scores (mood ≤ 2 for 3+ consecutive days)', 9);
  write('• Explicit crisis-related feeling tags selected during check ins', 9);
  write('When detected, the platform immediately:', 9);
  write('• Surfaces crisis resources for the country the user selects, or an international helpline directory', 9);
  write('• Raises a risk flag visible to the connected therapist (best effort, not real-time monitoring)', 9);
  write('• Offers access to the Emergency Calm grounding tools', 9);
  y += 4;

  heading('4. Therapist Responsibilities');
  write('Therapists using Theralink retain full clinical responsibility for their clients. Specifically:', 9);
  write('• Review risk flags promptly when notified', 9);
  write('• Maintain their own safeguarding procedures in accordance with the professional body and regulator that applies where they practise', 9);
  write('• Escalate concerns through their own clinical governance framework', 9);
  write('• Document safeguarding actions within their own professional records', 9);
  y += 4;

  heading('5. Moderator Responsibilities');
  write('Peer Circle moderators must:', 9);
  write('• Complete safeguarding awareness training before moderating', 9);
  write('• Intervene if a participant discloses risk of harm during a session', 9);
  write('• Redirect participants to crisis resources and report incidents via the moderation log', 9);
  write('• Never attempt to provide therapy or clinical advice within circles', 9);
  y += 4;

  heading('6. Platform Limitations');
  write('Theralink is not a crisis service. The platform:', 9);
  write('• Cannot guarantee in real time monitoring of all user content', 9);
  write('• Does not replace professional clinical judgment', 9);
  write('• Cannot make emergency service referrals on behalf of users', 9);
  write('• Relies on automated detection which may not capture all situations', 9);
  y += 4;

  heading('7. Data and Confidentiality');
  write('Safeguarding concerns are handled with strict confidentiality. Information is shared only:', 9);
  write('• With the user\'s connected therapist', 9);
  write('• With emergency services if there is an immediate threat to life (as required by law)', 9);
  write('• As required by legal or regulatory obligations', 9);
  y += 4;

  heading('8. Children and Young People');
  write('Theralink is not intended for users under 18. If we become aware a user is under 18, their account will be suspended and appropriate steps taken in accordance with the safeguarding legislation that applies in the user\'s country.', 9);
  y += 4;

  heading('9. United Kingdom');
  write('This section applies to users and therapists in the United Kingdom. Everywhere else, the general sections above apply and your own national services, regulators and legislation take their place.', 9);
  write('• Emergency services: 999. NHS non-emergency medical help: 111.', 9);
  write('• Samaritans: call 116 123, free, 24 hours a day, every day.', 9);
  write('• Shout: text SHOUT to 85258 for free, 24-hour text support.', 9);
  write('• UK therapists are expected to follow the safeguarding requirements of their professional body, such as the BACP, UKCP or BPS.', 9);
  write('• UK safeguarding legislation, including the Children Act 1989 and 2004 and the Care Act 2014, applies to concerns raised about users in the UK.', 9);
  write('• Data protection concerns in the UK can be raised with the Information Commissioner\'s Office (ICO).', 9);
  y += 4;

  heading('10. Review');
  write('This policy is reviewed annually and updated as needed to reflect changes in legislation, platform capabilities, or best practice guidance from the relevant regulators and professional bodies.', 9);
  y += 4;

  heading('11. Contact');
  write('Safeguarding concerns: info@theralinkapp.me', 9);
  write('Location: United Kingdom', 9);

  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(`Theralink. Safeguarding Policy. Page ${i} of ${totalPages}`, pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
  }
  doc.save('Theralink_Safeguarding_Policy.pdf');
}

export default function SafeguardingPolicy() {
  usePageMeta(PAGE_META.safeguarding);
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
                <h1 className="text-3xl font-bold text-foreground">Safeguarding Policy</h1>
              </div>
              <p className="text-sm text-muted-foreground">Effective Date: {EFFECTIVE_DATE}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">1. Purpose</h2>
              <p className="text-muted-foreground leading-relaxed">This policy sets out Theralink's approach to safeguarding users who may be at risk of harm. Theralink is a structured support tool. <strong>not a crisis service</strong>. but we take our duty of care seriously.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">Crisis resources for your country</h2>
              <p className="text-muted-foreground leading-relaxed">
                Pick your country to see the crisis lines that apply to you. Theralink never collects your precise
                location; the selection is manual and you can change it at any time.
              </p>
              <CrisisSupport />
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">2. Scope</h2>
              <p className="text-muted-foreground leading-relaxed">This policy applies to all users, therapists, moderators, and staff interacting with the Theralink platform.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">3. Automated Crisis Detection</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink implements automated monitoring to detect indicators of crisis:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Keywords and phrases associated with self-harm or suicidal ideation in check ins and journal entries</li>
                <li>Persistent low mood scores (mood ≤ 2 for 3+ consecutive days)</li>
                <li>Explicit crisis-related feeling tags selected during check ins</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-3">When detected, the platform immediately:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Surfaces crisis resources for the country the user selects (Theralink never collects precise location). Verified national lines are shown where we have them, and a link to an international helpline directory everywhere else</li>
                <li>Raises a risk flag visible to the user's connected therapist, if they have one. This is a best-effort prompt for the therapist to review, not real-time monitoring, and may be seen hours or days later</li>
                <li>Offers access to the Emergency Calm grounding tools</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">4. Therapist Responsibilities</h2>
              <p className="text-muted-foreground leading-relaxed">Therapists using Theralink retain <strong>full clinical responsibility</strong> for their clients:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Review risk flags promptly when notified</li>
                <li>Maintain their own safeguarding procedures in accordance with the professional body and regulator that applies where they practise</li>
                <li>Escalate concerns through their own clinical governance framework</li>
                <li>Document safeguarding actions within their own professional records</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">5. Moderator Responsibilities</h2>
              <p className="text-muted-foreground leading-relaxed">Peer Circle moderators must:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Complete safeguarding awareness training before moderating</li>
                <li>Intervene if a participant discloses risk of harm during a session</li>
                <li>Redirect participants to crisis resources and report incidents via the moderation log</li>
                <li>Never attempt to provide therapy or clinical advice within circles</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">6. Platform Limitations</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink is <strong>not a crisis service</strong>. The platform:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Does not monitor user content in real time. Risk flags are reviewed by therapists when they next work, not immediately</li>
                <li>Does not replace professional clinical judgment</li>
                <li>Cannot make emergency service referrals on behalf of users</li>
                <li>Relies on automated detection which may not capture all situations</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">7. Data and Confidentiality</h2>
              <p className="text-muted-foreground leading-relaxed">Safeguarding concerns are handled with strict confidentiality. Information is shared only:</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>With the user's connected therapist</li>
                <li>With emergency services if there is an immediate threat to life (as required by law)</li>
                <li>As required by legal or regulatory obligations</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">8. Children and Young People</h2>
              <p className="text-muted-foreground leading-relaxed">Theralink is not intended for users under 18. If we become aware a user is under 18, their account will be suspended and appropriate steps taken in accordance with the safeguarding legislation that applies in the user's country.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">9. United Kingdom</h2>
              <p className="text-muted-foreground leading-relaxed">This section applies to users and therapists in the United Kingdom. Everywhere else, the general sections above apply and your own national services, regulators and legislation take their place.</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>Emergency services: 999. NHS non-emergency medical help: 111.</li>
                <li>Samaritans: call 116 123, free, 24 hours a day, every day.</li>
                <li>Shout: text SHOUT to 85258 for free, 24-hour text support.</li>
                <li>UK therapists are expected to follow the safeguarding requirements of their professional body, such as the BACP, UKCP or BPS.</li>
                <li>UK safeguarding legislation, including the Children Act 1989 and 2004 and the Care Act 2014, applies to concerns raised about users in the UK.</li>
                <li>Data protection concerns in the UK can be raised with the Information Commissioner's Office (ICO).</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">If you are outside the UK, use the country selector above to see the crisis lines that apply where you are.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">10. Review</h2>
              <p className="text-muted-foreground leading-relaxed">This policy is reviewed annually and updated as needed to reflect changes in legislation, platform capabilities, or best practice guidance from the relevant regulators and professional bodies.</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">11. Contact</h2>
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

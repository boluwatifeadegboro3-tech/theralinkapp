import { Lock, Calendar, ThumbsUp, Smile, Mail, Linkedin, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useTranslation } from 'react-i18next';
import { socialLinks } from '@/config/landing';

export function Footer() {
  const { t } = useTranslation('common');
  const reassurances = [
    { icon: Lock, text: "Private and secure" },
    { icon: Calendar, text: "Cancel anytime" },
    { icon: ThumbsUp, text: "No judgment" },
    { icon: Smile, text: "No pressure" }
  ];

  return (
    <footer className="border-t border-border bg-card/50 py-10 mt-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Brand — centered with tagline */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center gap-2">
              <TheralinkLogo size="sm" className="h-6 w-auto" />
              <span className="font-semibold text-foreground tracking-wide text-base leading-none">THERALINK</span>
            </div>
            <p className="text-sm text-muted-foreground italic">
              {t('footer.tagline', 'The OS for modern mental healthcare.')}
            </p>
          </div>

          {/* Reassurances */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {reassurances.map((item, index) => (
              <div key={index} className="flex items-center justify-center gap-1.5">
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>

          {/* Contact + social */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <a
              href="mailto:info@theralinkapp.me"
              className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Mail className="h-4 w-4" />
              info@theralinkapp.me
            </a>
            {socialLinks.linkedin && (
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Theralink on LinkedIn"
                className="hover:text-primary transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {socialLinks.x && (
              <a
                href={socialLinks.x}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Theralink on X"
                className="hover:text-primary transition-colors"
              >
                <Twitter className="h-4 w-4" />
              </a>
            )}
          </div>

          {/* Links */}
          <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
            <div className="flex items-center justify-center gap-4">
              <Link to="/become-therapist" className="hover:text-primary transition-colors">For Therapists</Link>
              <Link to="/get-help" className="hover:text-primary transition-colors">Get Help</Link>
              <Link to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            </div>
            <div className="flex items-center justify-center gap-4">
              <Link to="/terms" className="hover:text-primary transition-colors">Terms</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
              <Link to="/dpa" className="hover:text-primary transition-colors">DPA</Link>
            </div>
            <div className="flex items-center justify-center gap-4">
              <Link to="/safeguarding" className="hover:text-primary transition-colors">Safeguarding</Link>
              <Link to="/acceptable-use" className="hover:text-primary transition-colors">Acceptable Use</Link>
              <span>© {new Date().getFullYear()}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Mail, Phone, ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { supportHref } from '@/lib/orgSupport';

export interface OrgSupport {
  organization_name?: string | null;
  support_line_name?: string | null;
  support_line_contact?: string | null;
  wellbeing_contact_name?: string | null;
  wellbeing_contact_email?: string | null;
}

/**
 * The support an organisation offers its own people (employee assistance
 * line, wellbeing contact), set by its admins in organisation Settings.
 * Read through a narrow database function that returns only these fields.
 */
export function OrgSupportCard({ enabled }: { enabled: boolean }) {
  const { t } = useTranslation('help');
  const [support, setSupport] = useState<OrgSupport | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void (supabase.rpc as unknown as (fn: string) => Promise<{ data: OrgSupport | null; error: unknown }>)('get_my_organization_support')
      .then(({ data, error }) => { if (alive && !error && data) setSupport(data); })
      .catch(() => {});
    return () => { alive = false; };
  }, [enabled]);

  if (!support) return null;
  const line = support.support_line_name?.trim() || '';
  const lineContact = support.support_line_contact?.trim() || '';
  const person = support.wellbeing_contact_name?.trim() || '';
  const email = support.wellbeing_contact_email?.trim() || '';
  if (!line && !lineContact && !person && !email) return null;
  const href = lineContact ? supportHref(lineContact) : null;
  const org = support.organization_name?.trim();

  return (
    <section aria-labelledby="org-support-heading" className="mb-8 rounded-3xl border border-border/70 bg-card p-5">
      <h2 id="org-support-heading" className="flex items-center gap-2 font-display text-2xl text-forest">
        <Building2 className="h-5 w-5" aria-hidden="true" />
        {org ? t('orgSupport.titleNamed', 'Support from {{org}}', { org }) : t('orgSupport.title', 'Support from your organisation')}
      </h2>
      <ul className="mt-3 space-y-2.5">
        {(line || lineContact) && (
          <li>
            {href ? (
              <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined} className="flex items-center gap-3 rounded-2xl bg-forest/10 p-3.5 text-forest hover:bg-forest/15">
                {href.startsWith('tel:') ? <Phone className="h-5 w-5 flex-none" aria-hidden="true" /> : <ExternalLink className="h-5 w-5 flex-none" aria-hidden="true" />}
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold">{line || t('orgSupport.line', 'Employee assistance line')}</span>
                  <span className="block text-[13.5px]">{lineContact}</span>
                </span>
              </a>
            ) : (
              <p className="rounded-2xl bg-forest/10 p-3.5 text-[15px] text-forest">
                <span className="block font-semibold">{line || t('orgSupport.line', 'Employee assistance line')}</span>
                {lineContact && <span className="block text-[13.5px]">{lineContact}</span>}
              </p>
            )}
          </li>
        )}
        {(person || email) && (
          <li>
            {email ? (
              <a href={`mailto:${email}`} className="flex items-center gap-3 rounded-2xl border border-border/70 p-3.5 hover:bg-muted/40">
                <Mail className="h-5 w-5 flex-none text-forest" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold">{person || t('orgSupport.contact', 'Wellbeing contact')}</span>
                  <span className="block truncate text-[13.5px] text-muted-foreground">{email}</span>
                </span>
              </a>
            ) : (
              <p className="rounded-2xl border border-border/70 p-3.5 text-[15px] font-semibold">{person}</p>
            )}
          </li>
        )}
      </ul>
    </section>
  );
}

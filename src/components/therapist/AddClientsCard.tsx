import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Link2, Mail, Upload } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TherapistInviteLinkCard } from './TherapistInviteLinkCard';

interface Props {
  onInviteByEmail: () => void;
  onImport: () => void;
  /** Start as one line that opens the three ways, once the list has people in it. */
  folded?: boolean;
}

/**
 * The three ways to add clients, one line each. Each opens its own short
 * sheet, so the Clients page stays a list of people.
 */
export function AddClientsCard({ onInviteByEmail, onImport, folded = false }: Props) {
  const { t } = useTranslation('therapist');
  const [linkOpen, setLinkOpen] = useState(false);
  const [open, setOpen] = useState(!folded);
  const rows = [
    { key: 'email', icon: Mail, label: t('addClients.byEmail', 'Invite by email'), onClick: onInviteByEmail },
    { key: 'link', icon: Link2, label: t('addClients.shareLink', 'Share your invite link'), onClick: () => setLinkOpen(true) },
    { key: 'import', icon: Upload, label: t('addClients.import', 'Import a list'), onClick: onImport },
  ];
  return (
    <section aria-labelledby="add-clients-heading">
      {folded ? (
        <h2 id="add-clients-heading" className="m-0">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={`flex min-h-[56px] w-full items-center gap-3 border border-card-border bg-card px-4 text-left text-[15px] font-semibold text-foreground ${open ? 'rounded-t-[20px] border-b-0' : 'rounded-[20px]'}`}
          >
            <span className="min-w-0 flex-1">{t('addClients.title', 'Add clients')}</span>
            <ChevronRight className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-90' : ''}`} aria-hidden="true" />
          </button>
        </h2>
      ) : (
        <h2 id="add-clients-heading" className="mb-2.5 ml-1 text-[12px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
          {t('addClients.title', 'Add clients')}
        </h2>
      )}
      {open && (
      <ul className={`divide-y divide-card-border overflow-hidden border border-card-border bg-card ${folded ? 'rounded-b-[20px]' : 'rounded-[20px]'}`}>
        {rows.map(({ key, icon: Icon, label, onClick }) => (
          <li key={key}>
            <button type="button" onClick={onClick} className="flex min-h-[60px] w-full items-center gap-3.5 px-4 text-left hover:bg-muted/40">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 text-[15px] font-semibold text-foreground">{label}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      )}
      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent className="sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-normal">{t('addClients.linkTitle', 'Your invite link')}</DialogTitle>
            <DialogDescription className="sr-only">{t('addClients.linkDesc', 'Share a link or a code that connects someone with you.')}</DialogDescription>
          </DialogHeader>
          <TherapistInviteLinkCard variant="plain" />
        </DialogContent>
      </Dialog>
    </section>
  );
}

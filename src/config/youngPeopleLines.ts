/**
 * National helplines for children and teenagers, shown to someone who says they
 * are under 18 at sign-up. Only lines confirmed as free and answered 24 hours a
 * day belong here. Other countries show their usual helplines instead.
 * Never add one without a source. Checked 2026-12-29; check again by 2027-06-30.
 */
export interface YoungPeopleLine {
  name: string;
  phone: string;
  /** Where the general directory does not hold this country's emergency number. */
  emergency?: string;
  source: string;
}

export const YOUNG_PEOPLE_LINES: Record<string, YoungPeopleLine> = {
  GB: { name: 'Childline', phone: '0800 1111', source: 'https://www.childline.org.uk/get-support/contacting-childline/' },
  IE: { name: 'Childline', phone: '1800 66 66 66', source: 'https://www.childline.ie/childlines-24-hour-support-line-and-other-services-explained' },
  CA: { name: 'Kids Help Phone', phone: '1-800-668-6868', source: 'https://kidshelpphone.ca/call' },
  AU: { name: 'Kids Helpline', phone: '1800 55 1800', source: 'https://www.kidshelpline.com.au/get-help/phone-counselling/' },
  NZ: { name: 'Youthline', phone: '0800 376 633', emergency: '111', source: 'https://www.kidshealth.org.nz/helplines-new-zealand' },
  ZA: { name: 'Childline South Africa', phone: '116', source: 'https://www.vukuzenzele.gov.za/childline-gives-children-lifeline' },
  NG: { name: 'Cece Yara Child Helpline', phone: '0800 800 8001', source: 'https://ceceyara.org/child-helpline/' },
  KE: { name: 'National Child Helpline', phone: '116', emergency: '999', source: 'https://socialprotection.go.ke/node/245' },
  IN: { name: 'Childline', phone: '1098', emergency: '112', source: 'https://childhelplineinternational.org/india-childline-india/' },
  ES: { name: 'Teléfono ANAR', phone: '116 111', source: 'https://www.anar.org/wp-content/uploads/2023/03/CARTA-DE-SERVICIO-TELEFONICO-116111-F_ANAR.pdf' },
  IT: { name: 'Telefono Azzurro', phone: '19696', source: 'https://azzurro.it' },
  FR: { name: 'Allô Enfance en Danger', phone: '119', source: 'https://www.info.gouv.fr/actualite/enfance-en-danger-en-cas-de-doute-contactez-le-119' },
  SE: { name: 'Bris', phone: '116 111', source: 'https://www.bris.se/for-barn-och-unga/prata-med-oss/' },
};

import i18n from 'i18next';

// ISO 3166-1 alpha-2 codes for the searchable crisis-support country picker.
// Names are resolved with Intl.DisplayNames so they follow the user's language,
// with a plain English fallback for older runtimes.

export const COUNTRY_CODES: string[] = [
  'AF','AL','DZ','AD','AO','AG','AR','AM','AU','AT','AZ','BS','BH','BD','BB','BY','BE','BZ','BJ','BT','BO','BA','BW','BR','BN','BG','BF','BI','KH','CM','CA','CV','CF','TD','CL','CN','CO','KM','CG','CD','CR','CI','HR','CU','CY','CZ','DK','DJ','DM','DO','EC','EG','SV','GQ','ER','EE','SZ','ET','FJ','FI','FR','GA','GM','GE','DE','GH','GR','GD','GT','GN','GW','GY','HT','HN','HK','HU','IS','IN','ID','IR','IQ','IE','IL','IT','JM','JP','JO','KZ','KE','KI','KW','KG','LA','LV','LB','LS','LR','LY','LI','LT','LU','MO','MG','MW','MY','MV','ML','MT','MH','MR','MU','MX','FM','MD','MC','MN','ME','MA','MZ','MM','NA','NR','NP','NL','NZ','NI','NE','NG','KP','MK','NO','OM','PK','PW','PS','PA','PG','PY','PE','PH','PL','PT','QA','RO','RU','RW','KN','LC','VC','WS','SM','ST','SA','SN','RS','SC','SL','SG','SK','SI','SB','SO','ZA','KR','SS','ES','LK','SD','SR','SE','CH','SY','TW','TJ','TZ','TH','TL','TG','TO','TT','TN','TR','TM','TV','UG','UA','AE','GB','US','UY','UZ','VU','VA','VE','VN','YE','ZM','ZW',
];

const FALLBACK: Record<string, string> = { GB: 'United Kingdom', US: 'United States' };

const namesIn = new Map<string, Intl.DisplayNames | null>();
function displayNames(language: string): Intl.DisplayNames | null {
  if (!namesIn.has(language)) {
    try {
      namesIn.set(language, new Intl.DisplayNames([language], { type: 'region' }));
    } catch {
      namesIn.set(language, null);
    }
  }
  return namesIn.get(language)!;
}

/** The name in the language Theralink is shown in, which may not be the phone's. */
export function countryName(code: string, language = i18n.language || 'en'): string {
  try {
    return displayNames(language)?.of(code) ?? FALLBACK[code] ?? code;
  } catch {
    return FALLBACK[code] ?? code;
  }
}

export interface CountryOption {
  code: string;
  name: string;
  /** Also found when searching, for someone who types the English name. */
  english: string;
}

export const allCountries = (language = i18n.language || 'en'): CountryOption[] => COUNTRY_CODES
  .map((code) => ({ code, name: countryName(code, language), english: countryName(code, 'en') }))
  .sort((a, b) => a.name.localeCompare(b.name, language));

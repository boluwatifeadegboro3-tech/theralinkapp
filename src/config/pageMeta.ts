import i18n from '@/i18n';

function seo(key: string) {
  return {
    get title() { return i18n.t(`seo.${key}.title`, { ns: 'common' }); },
    get description() { return i18n.t(`seo.${key}.description`, { ns: 'common' }); },
  };
}

export const PAGE_META = {
  landing: seo('landing'),
  auth: seo('auth'),
  dashboard: seo('dashboard'),
  progress: seo('progress'),
  checkIn: seo('checkIn'),
  tracks: seo('tracks'),
  circles: seo('circles'),
  skillLibrary: seo('skillLibrary'),
  getHelp: seo('getHelp'),
  emergencyCalm: seo('emergencyCalm'),
  supportChat: seo('supportChat'),
  profile: seo('profile'),
  questionnaire: seo('questionnaire'),
  onboarding: seo('onboarding'),
  journal: seo('journal'),
  reflections: seo('reflections'),
  activity: seo('activity'),
  notFound: seo('notFound'),
  dpa: seo('dpa'),
  safeguarding: seo('safeguarding'),
  therapistAgreement: seo('therapistAgreement'),
  acceptableUse: seo('acceptableUse'),
  memory: seo('memory'),
  myTherapist: seo('myTherapist'),
  focusAreas: seo('focusAreas'),
  focusSteps: seo('focusSteps'),
  reflect: seo('reflect'),
  therapistConsole: seo('therapistConsole'),
  therapistClient: seo('therapistClient'),
  connections: seo('connections'),
  eveningRitual: seo('eveningRitual'),
  therapistProfile: seo('therapistProfile'),
};

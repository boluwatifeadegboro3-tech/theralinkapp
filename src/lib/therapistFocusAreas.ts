// Canonical "What I help with" list used by the therapist application, the
// therapist Discoverability form and the public Find a Therapist search
// filter. Edit here only: a new area goes into one of the six groups.
// Therapists can add their own custom entries alongside these presets.
export const FOCUS_AREA_GROUPS: { name: string; areas: string[] }[] = [
  {
    name: 'Mood and worry',
    areas: [
      'Anxiety', 'Depression', 'Stress', 'Burnout', 'Sleep', 'Low self-esteem', 'Anger', 'Panic attacks',
      'Social anxiety', 'Overthinking & rumination', 'Health anxiety', 'Phobias', 'OCD', 'Bipolar',
      'Psychosis support', 'Chronic stress', 'Sleep disorders', 'Self-harm', 'Suicidal thoughts support',
    ],
  },
  {
    name: 'Trauma and loss',
    areas: [
      'Trauma', 'PTSD', 'Complex PTSD', 'Childhood trauma', 'Abuse & domestic violence', 'Dissociation',
      'Grief & loss', 'Bereavement by suicide', 'First responders', 'Veterans & armed forces',
    ],
  },
  {
    name: 'Relationships and family',
    areas: [
      'Relationships', 'Couples', 'Family conflict', 'Divorce & separation', 'Loneliness', 'Attachment',
      'Anger in relationships', 'Sex & intimacy', 'Parenthood', 'Single parenting', 'Adoption & fostering',
      'Carers', 'Caregiver burnout',
    ],
  },
  {
    name: 'Body and health',
    areas: [
      'Chronic illness', 'Chronic pain', 'Chronic fatigue', 'Disability', 'Eating & body image',
      'Disordered eating', 'Addiction & recovery', 'Gambling', 'Porn & compulsive behaviour',
      'Screen & gaming use', 'Sexual health', 'Perinatal & fertility', 'Infertility',
      'IVF & assisted conception', 'Postnatal', 'Menopause',
    ],
  },
  {
    name: 'Work and money',
    areas: [
      'Work & career', 'Workplace bullying', 'Money & finances', 'Academic stress', 'Students',
      'High performers & athletes', 'Entrepreneurs & founders', 'Retirement & ageing',
    ],
  },
  {
    name: 'Identity and culture',
    areas: [
      'Identity', 'LGBTQ+', 'Gender', 'Race & culture', 'Faith & spirituality',
      'Faith transitions & deconstruction', 'Life transitions', 'Migration & displacement',
      'Refugees & asylum seekers', 'Neurodivergence (ADHD/autism)', 'ADHD (adults)', 'Autistic adults',
      'Tics & Tourette\u2019s',
    ],
  },
];

export const FOCUS_AREAS: string[] = FOCUS_AREA_GROUPS.flatMap((g) => g.areas);

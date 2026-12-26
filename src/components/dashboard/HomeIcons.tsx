/** The three icons on Home's photo, drawn as one set: a line with a soft fill. */
const svg = {
  viewBox: '0 0 32 32', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'h-[31px] w-[31px]',
} as const;
/** One of the three equal parts of the cream bar under the greeting. */
export const HOME_ACTION = 'flex min-h-[86px] w-full flex-col items-center justify-center gap-1.5 px-1.5 py-3 text-center text-[13px] font-semibold leading-tight text-forest transition-colors hover:bg-sage-pale/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest';

const soft = 'fill-[#7fa58f]/40';

export function TalkIcon() {
  return (
    <svg {...svg}>
      <path className={soft} d="M12.5 4.5h8a7.5 7.5 0 0 1 0 15H16l-5.2 4v-4.3A7.5 7.5 0 0 1 12.5 4.5Z" />
      <path d="M12.6 10.4h8.6M12.6 14h5.2" />
      <path d="M27.2 17.6a6 6 0 0 1-1.7 8.3v2.6l-3.4-2.1h-3.4a5.6 5.6 0 0 1-3-.9" />
    </svg>
  );
}

export function WriteIcon() {
  return (
    <svg {...svg}>
      <path className={soft} stroke="none" d="M7.5 4.5h12a3 3 0 0 1 3 3V13l-7.8 8.2-1 5.3H7.5a3 3 0 0 1-3-3v-16a3 3 0 0 1 3-3Z" />
      <path d="M22.5 10V7.5a3 3 0 0 0-3-3h-12a3 3 0 0 0-3 3V24a3 3 0 0 0 3 3H11" />
      <path d="M9.5 10.5h8M9.5 15H14" />
      <path d="M25.3 13.4a2.2 2.2 0 0 1 3.1 3.1L19 26l-4.2 1.2L16 23Z" />
    </svg>
  );
}

export function CalmIcon() {
  return (
    <svg {...svg}>
      <path className={soft} d="M8.5 18a7.5 7.5 0 0 1 15 0Z" />
      <path d="M16 4v2.5M6.2 8.2 8 10M25.8 8.2 24 10M4 18h24" />
      <path d="M7.5 22.5c2.1-1.4 3.6-1.4 5.7 0s3.6 1.4 5.7 0 3.6-1.4 5.6 0M11.5 27c1.5-1 2.7-1 4.2 0s2.9 1 4.6 0" />
    </svg>
  );
}

// Pastel color tokens for feeling tags used in therapist surfaces.
// Maps the 10 known feeling tags to bg/text/border classes that work in light + dark modes.
// Unknown tags fall back to a neutral grey.

export interface TagStyle {
  bg: string;
  text: string;
  border: string;
}

const styles: Record<string, TagStyle> = {
  anxious:     { bg: 'bg-red-50 dark:bg-red-500/10',       text: 'text-red-700 dark:text-red-300',       border: 'border-red-200 dark:border-red-500/30' },
  tired:       { bg: 'bg-violet-50 dark:bg-violet-500/10', text: 'text-violet-700 dark:text-violet-300', border: 'border-violet-200 dark:border-violet-500/30' },
  hopeful:     { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-500/30' },
  overwhelmed: { bg: 'bg-orange-50 dark:bg-orange-500/10', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-500/30' },
  grateful:    { bg: 'bg-sky-50 dark:bg-sky-500/10',       text: 'text-sky-700 dark:text-sky-300',       border: 'border-sky-200 dark:border-sky-500/30' },
  frustrated:  { bg: 'bg-rose-50 dark:bg-rose-500/10',     text: 'text-rose-700 dark:text-rose-300',     border: 'border-rose-200 dark:border-rose-500/30' },
  calm:        { bg: 'bg-green-50 dark:bg-green-500/10',   text: 'text-green-700 dark:text-green-300',   border: 'border-green-200 dark:border-green-500/30' },
  lonely:      { bg: 'bg-fuchsia-50 dark:bg-fuchsia-500/10', text: 'text-fuchsia-700 dark:text-fuchsia-300', border: 'border-fuchsia-200 dark:border-fuchsia-500/30' },
  sad:         { bg: 'bg-blue-50 dark:bg-blue-500/10',     text: 'text-blue-700 dark:text-blue-300',     border: 'border-blue-200 dark:border-blue-500/30' },
  focused:     { bg: 'bg-teal-50 dark:bg-teal-500/10',     text: 'text-teal-700 dark:text-teal-300',     border: 'border-teal-200 dark:border-teal-500/30' },
};

const fallback: TagStyle = {
  bg: 'bg-muted',
  text: 'text-muted-foreground',
  border: 'border-border',
};

export function getTagStyle(tag: string): TagStyle {
  return styles[tag.toLowerCase()] ?? fallback;
}

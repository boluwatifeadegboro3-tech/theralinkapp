import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { directionLabel, directionStyle, type AreaSummary } from '@/hooks/useWellbeingAreas';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';

/** One tracked area, tappable through to its detail screen. */
export function AreaRow({ area }: { area: AreaSummary }) {
  const { t } = useTranslation('dashboard');
  const style = directionStyle(area.direction);
  return (
    <Link
      to={`/progress/area/${area.key}`}
      className="flex items-center gap-3 px-4 py-3.5 hover:opacity-90 transition-opacity"
      style={{ borderTop: '1px solid var(--neutral-skeleton)' }}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold" style={{ color: INK }}>{area.label}</p>
        <p className="text-[12.5px] mt-0.5 leading-snug" style={{ color: INK_SOFT }}>
          {area.changeText}
        </p>
      </div>
      <span
        className="shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-medium"
        style={style}
      >
        {directionLabel(t, area.direction)}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--neutral-caption)' }} />
    </Link>
  );
}

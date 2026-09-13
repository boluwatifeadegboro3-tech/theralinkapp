import { useTranslation } from 'react-i18next';
import { FOREST_DEEP, SAGE, SAGE_PALE } from '../constants';

export function BodyOutline({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  const { t } = useTranslation('dashboard');
  const isOn = (id: string) => selected.includes(id);
  const stroke = FOREST_DEEP;
  const fillOn = SAGE_PALE;
  const fillOff = 'transparent';

  return (
    <svg viewBox="0 0 200 360" width={200} height={360} aria-label={t('checkInFlow.step3.ariaBodyOutline')}>
      {/* Outline silhouette (very minimal) */}
      <g fill="none" stroke={stroke} strokeWidth={1.2}>
        {/* Head */}
        <circle cx="100" cy="40" r="22" />
        {/* Neck */}
        <line x1="100" y1="62" x2="100" y2="78" />
        {/* Torso */}
        <path d="M65,90 Q100,80 135,90 L132,200 Q100,210 68,200 Z" />
        {/* Arms */}
        <path d="M65,92 L40,170" />
        <path d="M135,92 L160,170" />
        {/* Hands */}
        <circle cx="38" cy="180" r="8" />
        <circle cx="162" cy="180" r="8" />
        {/* Legs */}
        <path d="M82,210 L78,330" />
        <path d="M118,210 L122,330" />
        {/* Feet */}
        <ellipse cx="75" cy="335" rx="10" ry="5" />
        <ellipse cx="125" cy="335" rx="10" ry="5" />
      </g>

      {/* Tappable zones */}
      <ZoneCircle cx={100} cy={40} r={22} on={isOn('head')} onClick={() => onToggle('head')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
      <ZoneShoulders on={isOn('shoulders')} onClick={() => onToggle('shoulders')} fillOn={fillOn} fillOff="transparent" stroke={SAGE} />
      <ZoneCircle cx={100} cy={110} r={22} on={isOn('throat_chest')} onClick={() => onToggle('throat_chest')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} label={t('checkInFlow.step3.ariaChest')} />
      <ZoneCircle cx={100} cy={170} r={20} on={isOn('stomach')} onClick={() => onToggle('stomach')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} label={t('checkInFlow.step3.ariaStomach')} />
      <ZoneCircle cx={38} cy={180} r={14} on={isOn('hands')} onClick={() => onToggle('hands')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
      <ZoneCircle cx={162} cy={180} r={14} on={isOn('hands')} onClick={() => onToggle('hands')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
      <ZoneCircle cx={100} cy={280} r={36} on={isOn('legs')} onClick={() => onToggle('legs')} fillOn={fillOn} fillOff={fillOff} stroke={SAGE} />
    </svg>
  );
}

function ZoneShoulders({ on, onClick, fillOn, fillOff, stroke }: {
  on: boolean; onClick: () => void; fillOn: string; fillOff: string; stroke: string;
}) {
  const { t } = useTranslation('dashboard');
  return (
    <g style={{ cursor: 'pointer' }} onClick={onClick} aria-label={t('checkInFlow.step3.ariaShoulders')}>
      <ellipse cx={72} cy={91} rx={18} ry={12} fill={on ? fillOn : fillOff} stroke={on ? stroke : 'transparent'} strokeWidth={1.5} strokeDasharray="3,3" opacity={on ? 0.85 : 1} />
      <ellipse cx={128} cy={91} rx={18} ry={12} fill={on ? fillOn : fillOff} stroke={on ? stroke : 'transparent'} strokeWidth={1.5} strokeDasharray="3,3" opacity={on ? 0.85 : 1} />
      <ellipse cx={72} cy={91} rx={24} ry={18} fill="transparent" />
      <ellipse cx={128} cy={91} rx={24} ry={18} fill="transparent" />
    </g>
  );
}

function ZoneCircle({ cx, cy, r, on, onClick, fillOn, fillOff, stroke, strokeDasharray, label }: {
  cx: number; cy: number; r: number; on: boolean; onClick: () => void;
  fillOn: string; fillOff: string; stroke: string; strokeDasharray?: string; label?: string;
}) {
  return (
    <g style={{ cursor: 'pointer' }} onClick={onClick} aria-label={label}>
      <circle
        cx={cx} cy={cy} r={r}
        fill={on ? fillOn : fillOff}
        stroke={on ? stroke : 'transparent'}
        strokeWidth={1.5}
        strokeDasharray={strokeDasharray}
        opacity={on ? 0.85 : 1}
      />
      {/* Invisible larger hit target */}
      <circle cx={cx} cy={cy} r={r + 6} fill="transparent" />
    </g>
  );
}

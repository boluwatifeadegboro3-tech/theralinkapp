import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  actionLabel: string;
  actionTo: string;
  actionIcon?: ReactNode;
}

const FOREST = 'hsl(var(--forest))';
const BORDER = '#e3ddce';

export function HistoryInsightBanner({ icon, title, subtitle, actionLabel, actionTo, actionIcon }: Props) {
  return (
    <div
      style={{
        background: 'linear-gradient(180deg, #efeadd 0%, #e8e1cf 100%)',
        border: `1px solid ${BORDER}`,
        borderRadius: 14,
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: '#fff',
            border: `1px solid ${BORDER}`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: FOREST,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 600,
              fontSize: 20,
              color: '#1e1e18',
              lineHeight: 1.1,
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 12, color: '#7a7264', marginTop: 2 }}>{subtitle}</div>
        </div>
      </div>

      <Link
        to={actionTo}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: FOREST,
          color: 'hsl(var(--cream))',
          borderRadius: 999,
          padding: '7px 14px',
          fontSize: 12,
          fontWeight: 500,
          textDecoration: 'none',
          flexShrink: 0,
        }}
      >
        {actionIcon}
        {actionLabel}
      </Link>
    </div>
  );
}

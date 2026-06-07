// Editorial hero preview cards — Theralink product-style mocks
interface Props {
  variant?: 'floating' | 'stacked';
  audience?: 'therapist' | 'client';
}

const FOREST = '#2d4a3e';
const SAGE = '#4a7c6a';
const INK = '#1a1714';
const INK_2 = '#3a3830';
const MUTED = '#9a9390';

export function HeroPreviewCards({ variant = 'floating', audience = 'therapist' }: Props) {
  const wrapperClass =
    variant === 'floating'
      ? 'hidden lg:block absolute right-12 top-1/2 -translate-y-1/2 w-[380px] ll-fade-in'
      : 'lg:hidden mx-auto max-w-[360px] mt-8 mb-2';

  if (audience === 'client') return <ClientMock wrapperClass={wrapperClass} variant={variant} />;
  return <TherapistMock wrapperClass={wrapperClass} variant={variant} />;
}

/* ───────────────── THERAPIST ───────────────── */
function TherapistMock({ wrapperClass, variant }: { wrapperClass: string; variant: string }) {
  const stats = [
    { label: 'Active', value: '5', sub: 'all engaged' },
    { label: 'Today', value: '2', sub: 'next 2:00 PM' },
    { label: 'Check-ins', value: '14', sub: 'this week' },
    { label: 'Avg mood', value: '5.0', sub: '↓ from last' },
  ];
  return (
    <div
      className={wrapperClass}
      style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}
      role="img"
      aria-label="Theralink therapist dashboard preview showing client roster, today's sessions, and an alert"
    >
      <div
        className="rounded-[22px] overflow-hidden"
        style={{
          background: '#fdfcfa',
          border: '1px solid #e8e4de',
          boxShadow: '0 12px 40px rgba(0,0,0,0.08)',
        }}
      >
        {/* Greeting band */}
        <div style={{ background: 'linear-gradient(160deg, #e8f0ec 0%, #f0ece0 100%)', padding: '20px 22px 18px' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: SAGE, letterSpacing: '0.14em', marginBottom: 6 }}>
            TODAY · TUE 4 JUN
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 24, fontWeight: 600, color: INK, lineHeight: 1.15 }}>
            Good afternoon,
            <br />
            <em style={{ color: SAGE, fontStyle: 'italic' }}>Dr. Reeves</em>
          </div>
          <div style={{ fontSize: 12, color: '#5a5550', marginTop: 6 }}>2 sessions today · 1 alert</div>
        </div>

        {/* Stats grid */}
        <div style={{ padding: '14px 14px 4px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {stats.map((s) => (
            <div
              key={s.label}
              style={{ background: '#fff', border: '1px solid #ece9e0', borderRadius: 14, padding: '10px 12px' }}
            >
              <div style={{ fontSize: 10, color: MUTED, letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div>
              <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, fontWeight: 600, color: INK, lineHeight: 1.1, marginTop: 2 }}>
                {s.value}
              </div>
              <div style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Alert client row */}
        <div style={{ padding: '8px 14px 16px' }}>
          <div
            style={{
              background: '#fffaf9',
              border: '1.5px solid #fad4d0',
              borderRadius: 14,
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: '#7c9ee825',
                color: '#3a5fb0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              AO
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: INK, marginBottom: 2 }}>Amara Osei</div>
              <div style={{ fontSize: 11, color: '#c0392b' }}>⚠ High stress flagged Tuesday</div>
            </div>
            <div style={{ width: 70, flexShrink: 0 }}>
              <Bar value={3} color="#c4623a" />
              <div style={{ height: 5 }} />
              <Bar value={8} color="#b08a7a" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────── CLIENT ───────────────── */
function ClientMock({ wrapperClass, variant }: { wrapperClass: string; variant: string }) {
  const week = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const todayIdx = 4;
  return (
    <div
      className={wrapperClass}
      style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}
      role="img"
      aria-label="Theralink client app preview showing daily check-in, mood selector, and a recent journal entry"
    >
      <div
        className="rounded-[22px] overflow-hidden"
        style={{
          background: '#f7f4ef',
          border: '1px solid #e8e3d8',
          boxShadow: '0 12px 40px rgba(0,0,0,0.08)',
          padding: 18,
        }}
      >
        {/* Streak strip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          {week.map((d, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10, color: MUTED, fontWeight: 500 }}>{d}</span>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: i === todayIdx ? FOREST : i < todayIdx ? '#d8d3c6' : 'transparent',
                  border: i === todayIdx || i < todayIdx ? 'none' : '1.5px solid #d8d3c6',
                }}
              />
            </div>
          ))}
        </div>

        {/* Prompt + moods */}
        <div
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontStyle: 'italic',
            fontSize: 17,
            color: INK_2,
            marginBottom: 12,
          }}
        >
          How are you right now?
        </div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, justifyContent: 'space-between' }}>
          {['🌧', '🌥', '🌤', '☀️', '🌿'].map((e, i) => (
            <div
              key={i}
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: i === 2 ? FOREST : '#eceae3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                boxShadow: i === 2 ? '0 0 0 3px rgba(255,255,255,0.7), 0 4px 12px rgba(45,74,62,0.25)' : 'none',
              }}
            >
              {e}
            </div>
          ))}
        </div>

        {/* Recent entry */}
        <div
          style={{
            background: '#fff',
            border: '1px solid #ece9e0',
            borderRadius: 14,
            padding: '12px 14px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 8 }}>
            <span style={{ fontSize: 10, color: MUTED, fontWeight: 500, letterSpacing: '0.04em' }}>TODAY · 8:14 AM</span>
            <div style={{ display: 'flex', gap: 10 }}>
              <span style={{ fontSize: 10, color: '#7a9e8e' }}>mood 6/10</span>
              <span style={{ fontSize: 10, color: MUTED }}>stress 4/10</span>
            </div>
          </div>
          <p
            style={{
              fontSize: 12.5,
              color: INK_2,
              lineHeight: 1.55,
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontStyle: 'italic',
              margin: 0,
            }}
          >
            Woke up already thinking about the presentation. Tried two slow breaths before reaching for my phone.
          </p>
        </div>

        {/* Privacy footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 6,
            marginTop: 12,
            paddingTop: 10,
            borderTop: '1px solid #e8e3d8',
            fontSize: 11,
            color: MUTED,
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontStyle: 'italic',
            lineHeight: 1.45,
          }}
        >
          <span aria-hidden>🔒</span>
          <span>Saved privately. Your therapist sees this before your next session.</span>
        </div>
      </div>
    </div>
  );
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{ height: 4, background: '#f0ede8', borderRadius: 4, overflow: 'hidden' }}>
      <div style={{ width: `${value * 10}%`, height: '100%', background: color, borderRadius: 4 }} />
    </div>
  );
}

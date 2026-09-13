// Editorial hero preview cards — Theralink product-style mocks
interface Props {
  variant?: 'floating' | 'stacked';
  audience?: 'therapist' | 'client';
}

const FOREST = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage))';
const INK = 'hsl(var(--ink))';
const INK_2 = '#3a3830';
const MUTED = 'hsl(var(--ink-muted))';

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
          background: 'hsl(var(--surface-warm))',
          border: '1px solid hsl(var(--border))',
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
              style={{ background: 'hsl(var(--card))', border: '1px solid var(--neutral-divider)', borderRadius: 14, padding: '10px 12px' }}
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
  const todayIdx = 6;
  const done = [0, 1, 3, 4];
  const faces = [
    { e: '😞', l: 'Rough' },
    { e: '🙁', l: 'Low' },
    { e: '😐', l: 'Okay' },
    { e: '🙂', l: 'Good' },
    { e: '😄', l: 'Great' },
  ];
  return (
    <div
      className={wrapperClass}
      style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}
      role="img"
      aria-label="Theralink app preview showing the morning greeting, weekly check in streak, and the quick check in mood selector"
    >
      <div
        className="rounded-[22px] overflow-hidden"
        style={{
          background: 'hsl(var(--cream))',
          border: '1px solid #e8e3d8',
          boxShadow: '0 12px 40px rgba(0,0,0,0.08)',
        }}
      >
        {/* Greeting header */}
        <div style={{ background: 'linear-gradient(160deg, #e9f0ea 0%, #f2efe5 100%)', padding: '18px 20px 16px' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: SAGE, letterSpacing: '0.14em', marginBottom: 6 }}>
            SUNDAY · AUGUST 30
          </div>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: 26,
              fontWeight: 600,
              color: INK,
              lineHeight: 1.1,
            }}
          >
            Good morning
          </div>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontStyle: 'italic',
              fontSize: 14,
              color: '#5a5550',
              marginTop: 8,
            }}
          >
            We can let things slow down here.
          </div>
          <div style={{ fontSize: 12, color: INK_2, marginTop: 8 }}>
            You've checked in <strong>4</strong> times this week
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 5, marginTop: 12 }}>
            {week.map((d, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 30,
                  borderRadius: 9,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 500,
                  background: done.includes(i) ? FOREST : '#fbfaf6',
                  color: done.includes(i) ? '#fff' : MUTED,
                  border: i === todayIdx ? `1.5px solid ${SAGE}` : '1px solid var(--neutral-divider)',
                }}
              >
                {d}
              </div>
            ))}
          </div>
        </div>

        {/* Quick check in */}
        <div style={{ padding: 16 }}>
          <div
            style={{
              background: 'hsl(var(--card))',
              border: '1px solid var(--neutral-divider)',
              borderRadius: 16,
              padding: '14px 14px 16px',
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 600, color: SAGE, letterSpacing: '0.12em', marginBottom: 6 }}>
              QUICK CHECK-IN
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: INK, marginBottom: 12 }}>How are you right now?</div>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'space-between' }}>
              {faces.map((f, i) => (
                <div
                  key={f.l}
                  style={{
                    flex: 1,
                    borderRadius: 14,
                    padding: '9px 2px',
                    textAlign: 'center',
                    background: i === 3 ? 'rgba(45,74,62,0.07)' : '#fbfaf6',
                    border: i === 3 ? `1.5px solid ${FOREST}` : '1px solid var(--neutral-divider)',
                  }}
                >
                  <div style={{ fontSize: 18, lineHeight: 1.2 }}>{f.e}</div>
                  <div style={{ fontSize: 9.5, color: MUTED, marginTop: 3 }}>{f.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Privacy footer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 6,
              marginTop: 12,
              fontSize: 11,
              color: MUTED,
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontStyle: 'italic',
              lineHeight: 1.45,
            }}
          >
            <span aria-hidden>🔒</span>
            <span>Saved privately. Yours to keep, yours to share only if you choose.</span>
          </div>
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

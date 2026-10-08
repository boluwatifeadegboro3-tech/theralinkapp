import * as React from 'npm:react@18.3.1'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Theralink'

interface WeeklyRecapProps {
  nickname?: string
  checkInCount?: number
  moodAvg?: number | null
  skillsPracticed?: number
  topTheme?: string | null
  insight?: string | null
  wellbeingScore?: number | null
  previousWellbeingScore?: number | null
  appUrl?: string
}

const WeeklyRecapEmail = ({
  nickname = '',
  checkInCount = 0,
  moodAvg = null,
  skillsPracticed = 0,
  topTheme = null,
  insight = null,
  wellbeingScore = null,
  previousWellbeingScore = null,
  appUrl = 'https://theralinkapp.me/dashboard',
}: WeeklyRecapProps) => {
  const delta =
    wellbeingScore != null && previousWellbeingScore != null
      ? wellbeingScore - previousWellbeingScore
      : null
  return (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your week between sessions on {SITE_NAME}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {nickname ? `${nickname}, here's your week.` : "Here's your week."}
        </Heading>
        <Text style={text}>
          A quiet look at the last seven days. Nothing to do. just something to notice.
        </Text>

        <Section style={statsRow}>
          <div style={statCard}>
            <div style={statLabel}>Check-ins</div>
            <div style={statValue}>{checkInCount}</div>
          </div>
          <div style={statCard}>
            <div style={statLabel}>Avg mood</div>
            <div style={statValue}>{moodAvg ? moodAvg.toFixed(1) : '.'}</div>
          </div>
          <div style={statCard}>
            <div style={statLabel}>Skills</div>
            <div style={statValue}>{skillsPracticed}</div>
          </div>
        </Section>

        {wellbeingScore != null && (
          <Section style={scoreBox}>
            <div style={statLabel}>Wellbeing score</div>
            <div style={scoreValue}>
              {wellbeingScore}
              {delta != null && delta !== 0 && (
                <span style={delta > 0 ? scoreDeltaUp : scoreDeltaDown}>
                  {delta > 0 ? ' +' : ' '}{delta}
                </span>
              )}
            </div>
            {delta != null && (
              <Text style={scoreCaption}>
                {delta > 0
                  ? 'Up from last week. whatever you did, it helped.'
                  : delta < 0
                    ? 'Down a little from last week. that happens, and it’s worth noticing.'
                    : 'Steady with last week.'}
              </Text>
            )}
          </Section>
        )}

        {insight && (
          <Text style={insightText}>"{insight}"</Text>
        )}

        {topTheme && (
          <Text style={themeText}>
            Most common theme this week: <strong>{topTheme}</strong>
          </Text>
        )}

        <Section style={{ textAlign: 'center', marginTop: '28px' }}>
          <Button href={appUrl} style={button}>
            Open my dashboard
          </Button>
        </Section>

        <Text style={footer}>
          You're getting this because you use {SITE_NAME}. We send one recap a week, on Sundays.
        </Text>
      </Container>
    </Body>
  </Html>
  )
}

export const template = {
  component: WeeklyRecapEmail,
  subject: ({ nickname }: Record<string, any>) =>
    nickname ? `${nickname}, your week between sessions` : 'Your week between sessions',
  displayName: 'Weekly recap',
  previewData: {
    nickname: 'Sam',
    checkInCount: 4,
    moodAvg: 6.2,
    skillsPracticed: 3,
    topTheme: 'work stress',
    insight: 'You felt calmer on days you did the breath skill.',
    wellbeingScore: 64,
    previousWellbeingScore: 58,
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { color: '#1a1a1a', fontSize: '24px', fontWeight: 300, marginBottom: '12px', lineHeight: '1.3' }
const text = { color: '#4a5a52', fontSize: '15px', lineHeight: '1.6', marginBottom: '20px' }
const statsRow = { display: 'flex', gap: '12px', margin: '20px 0' }
const statCard = {
  flex: 1,
  border: '1px solid #e8e4de',
  borderRadius: '10px',
  padding: '14px 12px',
  textAlign: 'center' as const,
  background: '#fafaf7',
}
const statLabel = { color: '#7a8580', fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.05em' }
const statValue = { color: '#1a1a1a', fontSize: '22px', fontWeight: 300, marginTop: '4px', fontFamily: 'Georgia, serif' }
const scoreBox = {
  border: '1px solid #e8e4de',
  borderRadius: '10px',
  padding: '16px 14px',
  textAlign: 'center' as const,
  background: '#fafaf7',
  margin: '0 0 20px',
}
const scoreValue = { color: '#1a1a1a', fontSize: '32px', fontWeight: 300, marginTop: '4px', fontFamily: 'Georgia, serif' }
const scoreDeltaUp = { color: '#4a7c6a', fontSize: '16px', fontWeight: 500 }
const scoreDeltaDown = { color: '#a85c4a', fontSize: '16px', fontWeight: 500 }
const scoreCaption = { color: '#7a8580', fontSize: '12px', marginTop: '6px', marginBottom: 0, lineHeight: '1.5' }
const insightText = {
  color: '#1a1a1a',
  fontSize: '15px',
  fontStyle: 'italic' as const,
  borderLeft: '3px solid #4a7c6a',
  paddingLeft: '14px',
  margin: '20px 0',
  lineHeight: '1.6',
}
const themeText = { color: '#4a5a52', fontSize: '13px', margin: '12px 0' }
const button = {
  backgroundColor: '#4a7c6a',
  color: '#ffffff',
  padding: '12px 24px',
  borderRadius: '8px',
  textDecoration: 'none',
  fontSize: '14px',
  fontWeight: 500,
  display: 'inline-block',
}
const footer = { color: '#9aa39e', fontSize: '11px', marginTop: '32px', textAlign: 'center' as const }

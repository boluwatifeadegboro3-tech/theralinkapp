import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Hr, Html, Link, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'
import { dailyInvitation } from '../daily-invitation.ts'

interface Props {
  quote?: string
  author?: string
  url?: string
  settingsUrl?: string
  date?: string
  voice?: EmailVoice
}

const Email = ({ quote, author, date = '2026-01-01', url = 'https://theralinkapp.me/check-in', settingsUrl = 'https://theralinkapp.me/settings', voice = ENGLISH_VOICE }: Props) => {
  const { say } = voice
  const invitation = dailyInvitation(date)
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say(invitation.body)}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>Theralink</Text>
          <Text style={eyebrow}>{say('A moment for today')}</Text>
          <Text style={heading}>{say(invitation.heading)}</Text>
          {quote ? (
            <Section style={card}>
              <Text style={quoteText}>{quote}</Text>
              {author && author !== 'Unknown' ? <Text style={authorText}>{author}</Text> : null}
            </Section>
          ) : null}
          <Text style={text}>{say(invitation.body)}</Text>
          <Section style={{ margin: '28px 0 8px' }}>
            <Button href={url} style={button}>{say('Check in now')}</Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            {say('You get this because daily reflections are on.')} <Link href={settingsUrl} style={footerLink}>{say('Change in Settings')}</Link>
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say(dailyInvitation(typeof d.date === 'string' ? d.date : '2026-01-01').subject),
  displayName: 'Daily moment',
  previewData: { quote: 'Progress, not perfection.', author: '' },
} satisfies TemplateEntry

const main = { backgroundColor: '#f6f5f1', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', padding: '24px 0' }
const container = { backgroundColor: '#ffffff', padding: '36px 32px', maxWidth: '520px', margin: '0 auto', borderRadius: '14px' }
const brand = { fontSize: '15px', fontWeight: '700', color: '#2a6b4f', margin: '0 0 28px' }
const eyebrow = { fontSize: '12px', letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: '#8a8a85', margin: '0 0 6px' }
const heading = { fontSize: '22px', fontWeight: '600', color: '#1a1a1a', margin: '0 0 20px', lineHeight: '1.3' }
const card = { backgroundColor: '#f1f6f3', borderLeft: '3px solid #2a6b4f', borderRadius: '8px', padding: '16px 20px', margin: '0 0 20px' }
const quoteText = { fontSize: '16px', color: '#1f2b25', lineHeight: '1.55', margin: '0', fontStyle: 'italic' as const }
const authorText = { fontSize: '13px', color: '#6b7a72', margin: '8px 0 0' }
const text = { fontSize: '15px', color: '#4a4a4a', lineHeight: '1.6', margin: '0' }
const button = { backgroundColor: '#2a6b4f', color: '#ffffff', padding: '12px 26px', borderRadius: '999px', textDecoration: 'none', fontSize: '15px', fontWeight: '600', display: 'inline-block' }
const hr = { borderColor: '#eeeeea', margin: '32px 0 16px' }
const footer = { fontSize: '12px', color: '#9a9a95', margin: '0', lineHeight: '1.5' }
const footerLink = { color: '#6b7a72', textDecoration: 'underline' }

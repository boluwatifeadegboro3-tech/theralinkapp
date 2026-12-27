// A client-initiated invitation to their therapist to join Theralink.
//
// Deliverability rules:
//   - Plain body, one short paragraph, no marketing card, no gradient.
//   - Single inline link (no big button).
//   - Uses the client's name so it reads as a personal note.
//   - The unsubscribe footer is appended by the system.

import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Html, Link, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistName?: string; clientName?: string; joinUrl?: string; note?: string; voice?: EmailVoice }

const Email = ({ therapistName = '', clientName, joinUrl = 'https://theralinkapp.me/join-therapist', note = '', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  const client = clientName || say('Your client')
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('{{client}} has invited you to join them on Theralink', { client })}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={text}>{hi(therapistName)}</Text>
          <Text style={text}>
            {say('{{client}} has invited you to join them on Theralink, a private space that helps therapists support their clients between sessions.', { client })}
          </Text>
          {note ? <Text style={quote}>"{note}"</Text> : null}
          <Text style={text}>{say('Your client has signed a sharing agreement. No health information is included in this email.')}</Text>
          <Text style={text}><Link href={joinUrl} style={link}>{say('Review the invitation from your client')}</Link></Text>
          <Text style={text}>
            {say('Sign in or create a therapist account using the email address this invitation was sent to. After you accept and your therapist account is approved, the history your client agreed to share will be available straight away.')}
          </Text>
          <Text style={text}>{say('The Theralink team')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('{{client}} has invited you to join them on Theralink', { client: d?.clientName || say('A client') }),
  displayName: 'Client -> therapist invite',
  previewData: {
    therapistName: 'Dr. Alex Rivera',
    clientName: 'Sam Taylor',
    joinUrl: 'https://theralinkapp.me/join-therapist?invite=example',
    note: 'I\'d love to keep our work together on one place.',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  color: '#1a1a1a',
}
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const text = {
  fontSize: '15px',
  lineHeight: '1.6',
  color: '#1a1a1a',
  margin: '0 0 16px',
}
const quote = {
  fontSize: '15px',
  lineHeight: '1.6',
  color: '#4a4a4a',
  margin: '0 0 16px',
  paddingLeft: '12px',
  borderLeft: '2px solid #d8d8d8',
  fontStyle: 'italic' as const,
}
const link = { color: '#357a5b', textDecoration: 'underline', wordBreak: 'break-all' as const }

// Short, personal-tone invite from a therapist to their client.
//
// Deliverability rules:
//   - Plain body, one short paragraph, no marketing card, no gradient.
//   - Single inline link (no big button) — reduces "Promotions" classification.
//   - Uses the therapist's name in the From/greeting so it reads as a personal note.
//   - The unsubscribe footer is appended by the system.

import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Html, Link, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistName?: string; clientName?: string; connectUrl?: string; note?: string; existingAccount?: boolean; voice?: EmailVoice }

const Email = ({ therapistName, clientName = '', connectUrl = 'https://theralinkapp.me', note = '', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('You are invited to connect on Theralink')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={text}>{hi(clientName.split(' ')[0])}</Text>
          <Text style={text}>{say('{{therapist}} has invited you to join Theralink.', { therapist: therapistName || say('Your therapist') })}</Text>
          <Text style={text}>{say('Connect securely, use your mental health tools, and begin using Theralink with your therapist.')}</Text>
          <Text style={text}>{say('Your privacy comes first. You are always in control of what you share.')}</Text>
          {note ? <Text style={quote}>"{note}"</Text> : null}
          <Text style={text}><Link href={connectUrl} style={link}>{say('Accept invitation')}</Link></Text>
          <Text style={text}>{say('We look forward to welcoming you.')}</Text>
          <Text style={text}>{say('The Theralink team')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('You are invited to connect on Theralink'),
  displayName: 'Therapist -> client invite',
  previewData: {
    therapistName: 'Dr. Alex Rivera',
    clientName: 'Sam Taylor',
    connectUrl: 'https://theralinkapp.me/invite/example-token',
    note: 'Looking forward to working together.',
    existingAccount: false,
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
const footer = {
  fontSize: '12px',
  color: '#888888',
  lineHeight: '1.5',
  margin: '28px 0 0',
}

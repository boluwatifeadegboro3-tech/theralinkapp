// Short, personal-tone invite from a therapist to their client.
//
// Deliverability rules:
//   - Plain body, one short paragraph, no marketing card, no gradient.
//   - Single inline link (no big button) — reduces "Promotions" classification.
//   - Uses the therapist's name in the From/greeting so it reads as a personal note.
//   - The unsubscribe footer is appended by the system.

import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Html,
  Link,
  Preview,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  therapistName?: string
  clientName?: string
  connectUrl?: string
  note?: string
  existingAccount?: boolean
}

const Email = ({
  therapistName = 'Your therapist',
  clientName = '',
  connectUrl = 'https://theralinkapp.me',
  note = '',
  existingAccount = false,
}: Props) => {
  const greetingName = clientName ? clientName.split(' ')[0] : 'there'

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{therapistName} has invited you to join Theralink</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={text}>Hi {greetingName},</Text>

          <Text style={text}>
            {therapistName} has invited you to connect with them on Theralink.
          </Text>

          <Text style={text}>
            Theralink is a secure mental health platform where you can privately reflect, journal, and track your wellbeing. If you choose, you can securely share selected reflections with your therapist to provide more meaningful context for your care.
          </Text>

          <Text style={text}>
            Your privacy comes first. You're always in control of what you share.
          </Text>

          {note && (<Text style={quote}>"{note}"</Text>)}

          <Text style={text}>
            <Link href={connectUrl} style={link}>Accept Invitation</Link>
          </Text>

          <Text style={text}>We look forward to welcoming you.</Text>
          <Text style={text}>The Theralink Team</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>) =>
    `${d?.therapistName ?? 'Your therapist'} has invited you to join Theralink`,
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

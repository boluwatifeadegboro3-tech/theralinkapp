// A client-initiated invitation to their therapist to join Theralink.
//
// Deliverability rules:
//   - Plain body, one short paragraph, no marketing card, no gradient.
//   - Single inline link (no big button).
//   - Uses the client's name so it reads as a personal note.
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
  joinUrl?: string
  note?: string
}

const Email = ({
  therapistName = 'there',
  clientName = 'Your client',
  joinUrl = 'https://theralinkapp.me/join-therapist',
  note = '',
}: Props) => {
  const greetingName = therapistName ? therapistName.split(' ')[0] : 'there'

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{clientName} has invited you to join them on Theralink</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={text}>Hi {greetingName},</Text>

          <Text style={text}>
            {clientName} has invited you to join them on Theralink — a private space that helps therapists support their clients between sessions.
          </Text>

          {note && (<Text style={quote}>"{note}"</Text>)}

          <Text style={text}>
            Theralink handles bookings, notes, and client management end to end, and gives clients gentle tools for the days between sessions.
          </Text>

          <Text style={text}>
            <Link href={joinUrl} style={link}>Create your therapist account</Link>
          </Text>

          <Text style={text}>
            Once you're in, {clientName.split(' ')[0]} will appear as a pending connection so you can accept and continue your work together.
          </Text>

          <Text style={text}>The Theralink Team</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `${(data?.clientName as string) || 'A client'} has invited you to join Theralink`,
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

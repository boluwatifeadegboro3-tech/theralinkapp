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

interface ExternalClientInviteProps {
  therapistName?: string
  clientName?: string
  connectUrl?: string
}

const ExternalClientInviteEmail = ({
  therapistName = 'Your therapist',
  clientName = '',
  connectUrl = 'https://theralinkapp.me',
}: ExternalClientInviteProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{therapistName} invited you to Theralink</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {clientName ? `${clientName}, ` : ''}you're invited to Theralink
        </Heading>
        <Text style={text}>
          {therapistName} has invited you to use {SITE_NAME} — a private space
          to track how you're doing between sessions and share the right context
          with your therapist.
        </Text>
        <Text style={text}>
          Tap the button below to create your free account. You'll be connected
          to {therapistName} automatically — no codes to copy.
        </Text>
        <Section style={{ textAlign: 'center', margin: '32px 0' }}>
          <Button href={connectUrl} style={button}>
            Accept invitation
          </Button>
        </Section>
        <Text style={smallText}>
          If the button doesn't work, paste this link into your browser:
          <br />
          <span style={{ color: '#357a5b', wordBreak: 'break-all' }}>{connectUrl}</span>
        </Text>
        <Text style={footer}>
          Clients use {SITE_NAME} for free. Your information is private and
          only shared with {therapistName}. — The {SITE_NAME} team
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ExternalClientInviteEmail,
  subject: (data: Record<string, any>) =>
    `${data.therapistName || 'Your therapist'} invited you to Theralink`,
  displayName: 'External client invitation',
  previewData: {
    therapistName: 'Dr. Alex Rivera',
    clientName: 'Sam',
    connectUrl: 'https://theralinkapp.me/join/example-token',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
}
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = {
  fontSize: '24px',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0 0 20px',
  lineHeight: '1.3',
}
const text = {
  fontSize: '15px',
  color: '#4a4a4a',
  lineHeight: '1.6',
  margin: '0 0 16px',
}
const smallText = {
  fontSize: '13px',
  color: '#666666',
  lineHeight: '1.6',
  margin: '24px 0 0',
}
const button = {
  backgroundColor: '#357a5b',
  color: '#ffffff',
  padding: '12px 28px',
  borderRadius: '8px',
  textDecoration: 'none',
  fontSize: '15px',
  fontWeight: '600',
  display: 'inline-block',
}
const footer = {
  fontSize: '13px',
  color: '#888888',
  margin: '32px 0 0',
  lineHeight: '1.5',
}

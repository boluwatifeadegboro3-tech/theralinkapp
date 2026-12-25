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

interface UnreadMessageProps {
  senderName?: string
  url?: string
}

const UnreadMessageEmail = ({
  senderName,
  url = 'https://theralinkapp.me',
}: UnreadMessageProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You have an unread message on {SITE_NAME}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>You have a new message</Heading>
        <Text style={text}>
          {senderName ? `${senderName} sent you a message` : 'You received a message'}{' '}
          on {SITE_NAME} more than an hour ago and it hasn't been opened yet.
        </Text>
        <Section style={{ textAlign: 'center', margin: '32px 0' }}>
          <Button href={url} style={button}>
            Open {SITE_NAME}
          </Button>
        </Section>
        <Text style={footer}>
          You're receiving this because a message in your {SITE_NAME} inbox went
          unread for over an hour.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: UnreadMessageEmail,
  subject: 'You have an unread message on Theralink',
  displayName: 'Unread message notification',
  previewData: {
    senderName: 'Dr. Sarah Mitchell',
    url: 'https://theralinkapp.me/dashboard',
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
}
const text = {
  fontSize: '15px',
  color: '#4a4a4a',
  lineHeight: '1.6',
  margin: '0 0 16px',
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

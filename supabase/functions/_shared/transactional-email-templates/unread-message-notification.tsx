import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { senderName?: string; url?: string; voice?: EmailVoice }

const Email = ({ senderName, url = 'https://theralinkapp.me', voice = ENGLISH_VOICE }: Props) => {
  const { say } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('You have an unread message on Theralink')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('You have a new message')}</Heading>
          <Text style={text}>{senderName
            ? say('{{name}} sent you a message on Theralink more than an hour ago and it has not been opened yet.', { name: senderName })
            : say('You received a message on Theralink more than an hour ago and it has not been opened yet.')}</Text>
          <Section style={{ textAlign: 'center', margin: '32px 0' }}>
            <Button href={url} style={button}>{say('Open Theralink')}</Button>
          </Section>
          <Text style={footer}>{say('You are receiving this because a message in your Theralink inbox went unread for over an hour.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('You have an unread message on Theralink'),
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

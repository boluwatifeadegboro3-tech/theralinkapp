import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { 
  title?: string
  body?: string
  /** Fills {{name}} style gaps in `body`; `at` fills {{when}} in the reader's own time. */
  values?: Record<string, string>
  at?: string
  url?: string
  voice?: EmailVoice
}

const Email = ({ title, body, values = {}, at, url = 'https://theralinkapp.me', voice = ENGLISH_VOICE }: Props) => {
  const { say } = voice
  const named = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, voice.stored(value)]))
  const message = !body ? '' : at || Object.keys(values).length ? say(body, { ...named, when: voice.when(at) }) : voice.stored(body)
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{title ? voice.stored(title) : say('You have a new notification on Theralink')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{title ? voice.stored(title) : say('You have a new notification')}</Heading>
          {message ? <Text style={text}>{message}</Text> : null}
          <Section style={{ textAlign: 'center', margin: '32px 0' }}>
            <Button href={url} style={button}>{say('Open in Theralink')}</Button>
          </Section>
          <Text style={footer}>{say('Or open this link:')} {url}</Text>
          <Text style={footer}>{say('You can choose which emails you get in Theralink under Settings, Notifications.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say, stored }: EmailVoice) => (d?.title ? stored(String(d.title)) : say('New notification on Theralink')),
  displayName: 'App notification',
  previewData: { title: 'Your therapist accepted your invitation', body: 'You can now message each other.', url: 'https://theralinkapp.me/dashboard' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '22px', fontWeight: '600', color: '#1a1a1a', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#4a4a4a', lineHeight: '1.6', margin: '0 0 16px' }
const button = { backgroundColor: '#357a5b', color: '#ffffff', padding: '12px 28px', borderRadius: '8px', textDecoration: 'none', fontSize: '15px', fontWeight: '600', display: 'inline-block' }
const footer = { fontSize: '13px', color: '#888888', margin: '32px 0 0', lineHeight: '1.5' }

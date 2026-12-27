import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { name?: string; voice?: EmailVoice }

const Email = ({ name, voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('Your Theralink account has been deleted')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('Your account has been deleted')}</Heading>
          <Text style={text}>{hi(name)}</Text>
          <Text style={text}>{say('Your Theralink account and the data linked to it have been permanently removed.')}</Text>
          <Text style={text}>{say('You will not receive any more emails from us. If you ever want to come back, you can sign up again with a fresh account at any time.')}</Text>
          <Text style={text}>{say('If you did not ask for this, please reply to this email or contact us at {{email}} straight away.', { email: 'info@theralinkapp.me' })}</Text>
          <Hr style={hr} />
          <Text style={footer}>Theralink</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('Your Theralink account has been deleted'),
  displayName: 'Account deleted',
  previewData: { name: 'Alex' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '24px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistFirstName?: string; voice?: EmailVoice }

const Email = ({ therapistFirstName, voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('What got in the way?')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{hi(therapistFirstName)}</Heading>
          <Text style={text}>{say('You signed up a week ago and have not added a client yet. That is completely normal. We just wanted to ask one honest question: what got in the way?')}</Text>
          <Text style={text}>{say('Was it the price? Time? Something about how Theralink looked? We read every reply, and your answer shapes what we build next.')}</Text>
          <Text style={text}>{say('If you would rather not have another tool buzzing at you, Quiet Mode in your settings mutes everything except safety alerts.')}</Text>
          <Text style={footer}>{say('The Theralink team')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('What got in the way?'),
  displayName: 'Therapist. 7d stuck check-in',
  previewData: { therapistFirstName: 'Sam' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px', maxWidth: '560px' }
const h1 = { fontSize: '20px', fontWeight: 600, color: '#1e3a2f', margin: '0 0 16px' }
const text = { fontSize: '15px', lineHeight: '1.55', color: '#1e3a2f', margin: '0 0 14px' }
const footer = { fontSize: '13px', color: '#6b7570', margin: '24px 0 0' }

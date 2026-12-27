import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { requesterName?: string; therapistName?: string; note?: string; voice?: EmailVoice }

const Email = ({ requesterName, therapistName, note = '', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  const therapist = therapistName || say('Your therapist')
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('Update on your session request')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('An update on your request')}</Heading>
          <Text style={text}>{hi(requesterName)}</Text>
          <Text style={text}>{say('Thanks for reaching out through Theralink.')}</Text>
          <Text style={text}>{say('Unfortunately, {{therapist}} is not taking new clients right now.', { therapist })}</Text>
          {note ? <Text style={text}>{note}</Text> : null}
          <Text style={text}>{say('You may want to try one of the UK directories, which list far more therapists than we do yet:')}</Text>
          <Text style={text}><a href="https://theralinkapp.me/find-support" style={{ color: '#2d4a3a' }}>theralinkapp.me/find-support</a></Text>
          <Hr style={hr} />
          <Text style={footer}>{say('Wishing you well, the Theralink team')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('Update on your session request'),
  displayName: 'Client. session request declined',
  previewData: { requesterName: 'Alex', therapistName: 'Dr. Sarah Johnson', note: '' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

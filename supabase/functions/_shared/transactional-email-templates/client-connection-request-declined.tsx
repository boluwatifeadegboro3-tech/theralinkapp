import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { clientName?: string; therapistName?: string; voice?: EmailVoice }

const Email = ({ clientName, therapistName, voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  const therapist = therapistName || say('Your therapist')
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('An update on your connection request')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('An update on your request')}</Heading>
          <Text style={text}>{hi(clientName)}</Text>
          <Text style={text}>{say('{{therapist}} is not able to take on new clients right now and has declined your connection request.', { therapist })}</Text>
          <Text style={text}>{say('You can find another therapist at any time from the Find a therapist page on Theralink.')}</Text>
          <Hr style={hr} />
          <Text style={footer}>{say('Theralink, a quieter place for the days between sessions.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('An update on your connection request'),
  displayName: 'Client. connection request declined',
  previewData: { clientName: 'Alex', therapistName: 'Dr. Sarah Johnson' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

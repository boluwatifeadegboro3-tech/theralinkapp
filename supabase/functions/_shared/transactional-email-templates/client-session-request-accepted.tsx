import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { requesterName?: string; therapistName?: string; connectUrl?: string; voice?: EmailVoice }

const Email = ({ requesterName, therapistName, connectUrl = 'https://theralinkapp.me', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  const therapist = therapistName || say('Your therapist')
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('{{therapist}} accepted your session request', { therapist })}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('{{therapist}} would like to connect', { therapist })}</Heading>
          <Text style={text}>{hi(requesterName)}</Text>
          <Text style={text}>{say('Good news. {{therapist}} has accepted your request through Theralink.', { therapist })}</Text>
          <Text style={text}>{say('Use the link below to set up your free Theralink account and connect with them. Clients never pay for Theralink. They will be in touch by email to schedule your first session.')}</Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={connectUrl} style={button}>{say('Connect with {{therapist}}', { therapist })}</Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>{say('Theralink, a quieter place for the days between sessions.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('{{therapist}} accepted your session request', { therapist: d.therapistName || say('Your therapist') }),
  displayName: 'Client. session request accepted',
  previewData: { requesterName: 'Alex', therapistName: 'Dr. Sarah Johnson', connectUrl: 'https://theralinkapp.me/invite/abc' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

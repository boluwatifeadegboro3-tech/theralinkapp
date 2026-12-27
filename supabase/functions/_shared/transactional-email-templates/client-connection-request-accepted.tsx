import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { clientName?: string; therapistName?: string; openUrl?: string; voice?: EmailVoice }

const Email = ({ clientName, therapistName, openUrl = 'https://theralinkapp.me/my-therapist', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  const therapist = therapistName || say('Your therapist')
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('{{therapist}} accepted your connection request', { therapist })}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('You are connected')}</Heading>
          <Text style={text}>{hi(clientName)}</Text>
          <Text style={text}>{say('{{therapist}} accepted your connection request. You can now message them and book sessions through Theralink.', { therapist })}</Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={openUrl} style={button}>{say('Go to your therapist')}</Button>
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
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('{{therapist}} accepted your connection request', { therapist: d.therapistName || say('Your therapist') }),
  displayName: 'Client. connection request accepted',
  previewData: { clientName: 'Alex', therapistName: 'Dr. Sarah Johnson', openUrl: 'https://theralinkapp.me/my-therapist' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

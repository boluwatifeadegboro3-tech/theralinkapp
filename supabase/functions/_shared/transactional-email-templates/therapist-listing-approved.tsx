import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistName?: string; publicUrl?: string; voice?: EmailVoice }

const Email = ({ therapistName, publicUrl = 'https://theralinkapp.me/find-support', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('You are now listed on Theralink')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('You are listed')}</Heading>
          <Text style={text}>{hi(therapistName)}</Text>
          <Text style={text}>{say('Your public listing on Theralink has been approved.')}</Text>
          <Text style={text}>{say('New clients can now find you on the Find a therapist page and request a first session.')}</Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={publicUrl} style={button}>{say('View your listing')}</Button>
          </Section>
          <Text style={text}>{say('You can edit your details from Settings at any time. We review edits before they go live.')}</Text>
          <Hr style={hr} />
          <Text style={footer}>{say('Theralink. Clinical responsibility stays with you.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('You are now listed on Theralink'),
  displayName: 'Therapist listing approved',
  previewData: { therapistName: 'Sarah', publicUrl: 'https://theralinkapp.me/find-support' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '24px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

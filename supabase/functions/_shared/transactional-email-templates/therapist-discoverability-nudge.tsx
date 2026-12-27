import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistFirstName?: string; voice?: EmailVoice }

const Email = ({ therapistFirstName, voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('Clients cannot find you on Theralink yet')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{hi(therapistFirstName)}</Heading>
          <Text style={text}>{say('Your public listing on Theralink is off, so you do not appear when people search the Find a therapist page. Turning it on takes a moment, and you stay in full control of what is shown.')}</Text>
          <Section style={{ margin: '24px 0' }}>
            <Button href={"https://theralinkapp.me/therapist?view=profile"} style={button}>{say('Turn on your listing')}</Button>
          </Section>
          <Text style={text}>{say('You can switch it off again at any time from Settings.')}</Text>
          <Text style={footer}>{say('The Theralink team')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('Clients cannot find you on Theralink yet'),
  displayName: 'Therapist. discoverability nudge',
  previewData: { therapistFirstName: 'Sam' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px', maxWidth: '560px' }
const h1 = { fontSize: '20px', fontWeight: 600, color: '#1e3a2f', margin: '0 0 16px' }
const text = { fontSize: '15px', lineHeight: '1.55', color: '#1e3a2f', margin: '0 0 14px' }
const button = {
  background: '#4a7c6a', color: '#ffffff', padding: '11px 22px',
  borderRadius: '10px', textDecoration: 'none', fontSize: '14px', fontWeight: 600,
}
const footer = { fontSize: '13px', color: '#6b7570', margin: '24px 0 0' }

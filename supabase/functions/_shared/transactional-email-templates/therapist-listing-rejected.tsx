import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistName?: string; reason?: string; editUrl?: string; voice?: EmailVoice }

const Email = ({ therapistName, reason = '', editUrl = 'https://theralinkapp.me/profile', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('A note on your Theralink listing')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('A note on your listing')}</Heading>
          <Text style={text}>{hi(therapistName)}</Text>
          <Text style={text}>{say('Thank you for submitting a public listing on Theralink. Before it goes live we would like a small change.')}</Text>
          {reason ? <Section style={card}><Text style={label}>{say('What we would like changed')}</Text><Text style={value}>{reason}</Text></Section> : null}
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={editUrl} style={button}>{say('Update your listing')}</Button>
          </Section>
          <Text style={text}>{say('Once you have updated it, we will review your listing again.')}</Text>
          <Hr style={hr} />
          <Text style={footer}>Theralink</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('A note on your Theralink listing'),
  displayName: 'Therapist listing rejected',
  previewData: { therapistName: 'Sarah', reason: 'Please reword the bio in plain English.', editUrl: 'https://theralinkapp.me/profile' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const card = { background: '#fdf6ec', border: '1px solid #ecdfc4', borderRadius: '12px', padding: '16px 20px' }
const label = { fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: '#7a6c4a', margin: '8px 0 2px' }
const value = { fontSize: '14px', color: '#2d2d2d', margin: '0 0 6px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

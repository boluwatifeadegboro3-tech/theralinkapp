import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistName?: string; clientName?: string; at?: string; note?: string; openUrl?: string; voice?: EmailVoice }

const Email = ({ therapistName, clientName, at, note = '', openUrl = 'https://theralinkapp.me/therapist?tab=requests', voice = ENGLISH_VOICE }: Props) => {
  const { say, hi } = voice
  const client = clientName || say('Your client')
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('{{client}} asked for a session', { client })}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('New session request')}</Heading>
          <Text style={text}>{hi(therapistName)}</Text>
          <Text style={text}>{say('{{client}} asked for a session', { client })}</Text>
          {at || note ? <Section style={card}>
            {at ? <><Text style={label}>{say('Requested time')}</Text><Text style={value}>{voice.when(at)}</Text></> : null}
            {note ? <><Text style={label}>{say('Their note')}</Text><Text style={value}>{note}</Text></> : null}
          </Section> : null}
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={openUrl} style={button}>{say('Confirm or decline')}</Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>{say('Theralink. Clinical responsibility stays with you.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('{{client}} asked for a session', { client: d?.clientName || say('A client') }),
  displayName: 'Therapist. existing client session request',
  previewData: { therapistName: 'Sarah', clientName: 'Alex', at: '2027-09-14T15:00:00Z', note: 'Could we do a bit earlier if possible?', openUrl: 'https://theralinkapp.me/therapist?tab=requests' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const card = { background: '#f7f4ef', border: '1px solid #d8e0d6', borderRadius: '12px', padding: '16px 20px' }
const label = { fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: '#6b7a6b', margin: '8px 0 2px' }
const value = { fontSize: '14px', color: '#2d2d2d', margin: '0 0 6px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

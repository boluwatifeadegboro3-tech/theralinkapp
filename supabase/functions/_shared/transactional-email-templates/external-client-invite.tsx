import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'
import type { TemplateEntry } from './registry.ts'

interface Props { therapistName?: string; clientName?: string; connectUrl?: string; voice?: EmailVoice }

const Email = ({ therapistName, clientName = '', connectUrl = 'https://theralinkapp.me', voice = ENGLISH_VOICE }: Props) => {
  const { say } = voice
  const therapist = therapistName || say('Your therapist')
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('{{therapist}} invited you to Theralink', { therapist })}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>
            {clientName ? say('{{name}}, you are invited to Theralink', { name: clientName }) : say('You are invited to Theralink')}
          </Heading>
          <Text style={text}>
            {say('{{therapist}} has invited you to use Theralink, a private space to track how you are doing between sessions and share what helps with your therapist.', { therapist })}
          </Text>
          <Text style={text}>
            {say('Use the button below to create your free account. You will be connected to {{therapist}} automatically, with no codes to copy.', { therapist })}
          </Text>
          <Section style={{ textAlign: 'center', margin: '32px 0' }}>
            <Button href={connectUrl} style={button}>{say('Accept invitation')}</Button>
          </Section>
          <Text style={smallText}>
            {say('If the button does not work, paste this link into your browser:')}
            <br />
            <span style={{ color: '#357a5b', wordBreak: 'break-all' }}>{connectUrl}</span>
          </Text>
          <Text style={footer}>
            {say('Clients use Theralink for free. You choose what you share with {{therapist}}.', { therapist })}
            <br />
            {say('The Theralink team')}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>, { say }: EmailVoice) => say('{{therapist}} invited you to Theralink', { therapist: d.therapistName || say('Your therapist') }),
  displayName: 'External client invitation',
  previewData: {
    therapistName: 'Dr. Alex Rivera',
    clientName: 'Sam',
    connectUrl: 'https://theralinkapp.me/invite/example-token',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
}
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = {
  fontSize: '24px',
  fontWeight: '600',
  color: '#1a1a1a',
  margin: '0 0 20px',
  lineHeight: '1.3',
}
const text = {
  fontSize: '15px',
  color: '#4a4a4a',
  lineHeight: '1.6',
  margin: '0 0 16px',
}
const smallText = {
  fontSize: '13px',
  color: '#666666',
  lineHeight: '1.6',
  margin: '24px 0 0',
}
const button = {
  backgroundColor: '#357a5b',
  color: '#ffffff',
  padding: '12px 28px',
  borderRadius: '8px',
  textDecoration: 'none',
  fontSize: '15px',
  fontWeight: '600',
  display: 'inline-block',
}
const footer = {
  fontSize: '13px',
  color: '#888888',
  margin: '32px 0 0',
  lineHeight: '1.5',
}

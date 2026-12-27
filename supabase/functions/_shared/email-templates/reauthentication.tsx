/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import { Body, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'

import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'

interface ReauthenticationEmailProps { token: string; voice?: EmailVoice }

export const ReauthenticationEmail = ({ token, voice = ENGLISH_VOICE }: ReauthenticationEmailProps) => {
  const { say } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('Your verification code')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('Confirm it is you')}</Heading>
          <Text style={text}>{say('Use the code below to confirm it is you:')}</Text>
          <Text style={codeStyle}>{token}</Text>
          <Text style={footer}>{say('This code will expire shortly. If you did not ask for it, you can safely ignore this email.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export default ReauthenticationEmail

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }
const container = { padding: '20px 25px' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#000000',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: '#55575d',
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const codeStyle = {
  fontFamily: 'Courier, monospace',
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#000000',
  margin: '0 0 30px',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }

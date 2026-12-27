/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'

import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'

interface RecoveryEmailProps { confirmationUrl: string; voice?: EmailVoice }

export const RecoveryEmail = ({ confirmationUrl, voice = ENGLISH_VOICE }: RecoveryEmailProps) => {
  const { say } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('Reset your password')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('Reset your password')}</Heading>
          <Text style={text}>{say('We received a request to reset your Theralink password. Use the button below to choose a new one.')}</Text>
          <Button style={button} href={confirmationUrl}>{say('Reset password')}</Button>
          <Text style={footer}>{say('If you did not ask to reset your password, you can safely ignore this email. Your password will not change.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export default RecoveryEmail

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
const button = {
  backgroundColor: '#4a8360',
  color: '#ffffff',
  fontSize: '14px',
  borderRadius: '12px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }

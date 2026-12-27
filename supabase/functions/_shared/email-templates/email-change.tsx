/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'

import { ENGLISH_VOICE, type EmailVoice } from '../email-say.ts'

interface EmailChangeEmailProps { 
  // The address on the account today. The copy sent to the new address must
  // still say "from old to new", so `email` (the recipient) is not used here.
  oldEmail: string; newEmail: string; confirmationUrl: string; voice?: EmailVoice }

export const EmailChangeEmail = ({ oldEmail, newEmail, confirmationUrl, voice = ENGLISH_VOICE }: EmailChangeEmailProps) => {
  const { say } = voice
  return (
    <Html lang={voice.lang} dir={voice.dir}>
      <Head />
      <Preview>{say('Confirm your email change')}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{say('Confirm your email change')}</Heading>
          <Text style={text}>{say('You asked to change the email address on your Theralink account from {{old}} to {{new}}.', { old: oldEmail, new: newEmail })}</Text>
          <Text style={text}>{say('Use the button below to confirm this change:')}</Text>
          <Button style={button} href={confirmationUrl}>{say('Confirm email change')}</Button>
          <Text style={footer}>{say('If you did not ask for this change, please secure your account straight away.')}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export default EmailChangeEmail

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
const link = { color: 'inherit', textDecoration: 'underline' }
const button = {
  backgroundColor: '#4a8360',
  color: '#ffffff',
  fontSize: '14px',
  borderRadius: '12px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }

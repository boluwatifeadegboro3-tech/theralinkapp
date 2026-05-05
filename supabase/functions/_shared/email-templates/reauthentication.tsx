/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your verification code</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={brand}>
          <Text style={brandText}>TheraLink</Text>
        </Section>
        <Heading style={h1}>Confirm it's you</Heading>
        <Text style={text}>Use the code below to confirm your identity:</Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={footer}>
          This code expires shortly. If you didn't request it, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
}
const container = { padding: '32px 28px', maxWidth: '560px', margin: '0 auto' }
const brand = { margin: '0 0 24px' }
const brandText = {
  fontSize: '15px',
  fontWeight: 600 as const,
  color: '#4a7c6a',
  letterSpacing: '0.02em',
  margin: 0,
}
const h1 = {
  fontSize: '24px',
  fontWeight: 600 as const,
  color: '#1a1714',
  margin: '0 0 16px',
  lineHeight: '1.3',
}
const text = {
  fontSize: '15px',
  color: '#5a5550',
  lineHeight: '1.6',
  margin: '0 0 24px',
}
const codeStyle = {
  fontFamily: "'Courier New', Courier, monospace",
  fontSize: '28px',
  fontWeight: 700 as const,
  letterSpacing: '0.15em',
  color: '#1a1714',
  backgroundColor: '#f7f4ef',
  padding: '16px 20px',
  borderRadius: '12px',
  textAlign: 'center' as const,
  margin: '0 0 24px',
}
const footer = {
  fontSize: '13px',
  color: '#9a9390',
  margin: '32px 0 0',
  lineHeight: '1.5',
}

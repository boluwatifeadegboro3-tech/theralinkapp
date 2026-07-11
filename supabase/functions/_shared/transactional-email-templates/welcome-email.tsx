import * as React from 'npm:react@18.3.1'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'TheraLink'

interface Props {
  name?: string | null
  role?: 'client' | 'therapist' | string
  url?: string
}

const WelcomeEmail = ({
  name,
  role = 'client',
  url = 'https://theralinkapp.me/dashboard',
}: Props) => {
  const firstName = typeof name === 'string' && name.trim()
    ? name.trim().split(/\s+/)[0]
    : ''
  const isTherapist = role === 'therapist'

  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>Welcome to {SITE_NAME}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={brand}>{SITE_NAME}</Heading>
          <Heading style={h1}>
            {firstName ? `Welcome, ${firstName}` : `Welcome to ${SITE_NAME}`}
          </Heading>
          <Text style={text}>
            {isTherapist
              ? 'Thank you for applying to join TheraLink as a clinician. Your application is now with our review team.'
              : 'Your private space for check-ins, reflection, and evidence-based support is ready.'}
          </Text>
          <Text style={text}>
            {isTherapist
              ? 'While your credentials are reviewed, you can explore the client experience and get familiar with the tools your future clients may use between sessions.'
              : 'You can start with a short check-in, use a grounding tool, or simply explore at your own pace.'}
          </Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={url} style={button}>
              {isTherapist ? 'Explore the client experience' : 'Open TheraLink'}
            </Button>
          </Section>
          <Text style={footer}>
            Clinical responsibility remains with your therapist or care team. {SITE_NAME} is not an emergency crisis service.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: WelcomeEmail,
  subject: `Welcome to ${SITE_NAME}`,
  displayName: 'Welcome email',
  previewData: {
    name: 'Sam',
    role: 'therapist',
    url: 'https://theralinkapp.me/dashboard?as=client',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
}
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const brand = { fontSize: '16px', fontWeight: '700', color: '#357a5b', margin: '0 0 18px' }
const h1 = { fontSize: '24px', fontWeight: '600', color: '#1a1a1a', margin: '0 0 18px' }
const text = { fontSize: '15px', color: '#4a4a4a', lineHeight: '1.6', margin: '0 0 16px' }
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
const footer = { fontSize: '13px', color: '#777777', margin: '24px 0 0', lineHeight: '1.5' }
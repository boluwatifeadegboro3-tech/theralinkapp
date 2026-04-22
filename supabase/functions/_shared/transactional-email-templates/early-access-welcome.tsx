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

const SITE_NAME = 'Theralink'

interface EarlyAccessWelcomeProps {
  url?: string
}

const EarlyAccessWelcomeEmail = ({
  url = 'https://theralinkapp.me/become-therapist',
}: EarlyAccessWelcomeProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You're on the {SITE_NAME} early-access list 🌿</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>You're on the list 🌿</Heading>
        <Text style={text}>
          Thanks for joining the {SITE_NAME} early-access list. We're building
          the operating system for modern mental healthcare — and your interest
          helps shape what comes next.
        </Text>
        <Text style={text}>
          We'll be in touch soon with an invite. In the meantime, you can
          explore what {SITE_NAME} offers for therapists.
        </Text>
        <Section style={{ textAlign: 'center', margin: '32px 0' }}>
          <Button href={url} style={button}>
            Explore {SITE_NAME} for therapists
          </Button>
        </Section>
        <Text style={footer}>
          You're receiving this because you signed up for early access at
          theralinkapp.me. — The {SITE_NAME} team
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: EarlyAccessWelcomeEmail,
  subject: "You're on the Theralink early-access list 🌿",
  displayName: 'Early access welcome',
  previewData: {
    url: 'https://theralinkapp.me/become-therapist',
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
}
const text = {
  fontSize: '15px',
  color: '#4a4a4a',
  lineHeight: '1.6',
  margin: '0 0 16px',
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

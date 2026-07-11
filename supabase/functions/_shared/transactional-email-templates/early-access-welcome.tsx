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
          the operating system for modern mental healthcare. and your interest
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
          theralinkapp.me.. The {SITE_NAME} team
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
    '-apple-system, BlinkMacSystemFont, "Segoe UI"
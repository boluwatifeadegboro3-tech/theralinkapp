import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'TheraLink'

interface Props {
  therapistFirstName?: string
}

const TherapistWalkthroughOfferEmail = ({ therapistFirstName }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>A quick offer — 10 minutes to walk you through TheraLink</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {therapistFirstName ? `Hi ${therapistFirstName},` : 'Hi there,'}
        </Heading>
        <Text style={text}>
          Saw you signed up to {SITE_NAME} yesterday. I&apos;d love to give you a 10-minute
          walkthrough — show you exactly how the pre-session digest works and how to
          add your first client without any friction.
        </Text>
        <Section style={{ margin: '24px 0' }}>
          <Button href="https://theralinkapp.me/therapist" style={button}>
            Open my dashboard
          </Button>
        </Section>
        <Text style={text}>
          If a quick call would help, just reply to this email and I&apos;ll send a couple
          of times that work for you.
        </Text>
        <Text style={footer}>— The {SITE_NAME} team</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: TherapistWalkthroughOfferEmail,
  subject: 'A quick 10-minute walkthrough?',
  displayName: 'Therapist — 24h walkthrough offer',
  previewData: { therapistFirstName: 'Sam' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px', maxWidth: '560px' }
const h1 = { fontSize: '20px', fontWeight: 600, color: '#1e3a2f', margin: '0 0 16px' }
const text = { fontSize: '15px', lineHeight: '1.55', color: '#1e3a2f', margin: '0 0 14px' }
const button = {
  background: '#4a7c6a', color: '#ffffff', padding: '11px 22px',
  borderRadius: '10px', textDecoration: 'none', fontSize: '14px', fontWeight: 600,
}
const footer = { fontSize: '13px', color: '#6b7570', margin: '24px 0 0' }

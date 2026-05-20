import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Theralink'

interface Props {
  therapistFirstName?: string
}

const TherapistDiscoverabilityNudgeEmail = ({ therapistFirstName }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Clients can't find you on {SITE_NAME} yet</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {therapistFirstName ? `Hi ${therapistFirstName},` : 'Hi there,'}
        </Heading>
        <Text style={text}>
          Your {SITE_NAME} public listing is currently off, which means you won't
          appear when people search the Find a Therapist directory. Turning it on
          takes a moment, and you stay in full control of what's shown.
        </Text>
        <Section style={{ margin: '24px 0' }}>
          <Button href="https://theralinkapp.me/settings?section=discoverability" style={button}>
            Turn on discoverability
          </Button>
        </Section>
        <Text style={text}>
          You can switch it back off any time from Settings.
        </Text>
        <Text style={footer}>— The {SITE_NAME} team</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: TherapistDiscoverabilityNudgeEmail,
  subject: "Clients can't find you yet on Theralink",
  displayName: 'Therapist — discoverability nudge',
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

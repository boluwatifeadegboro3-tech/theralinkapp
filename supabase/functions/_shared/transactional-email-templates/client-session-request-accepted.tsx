import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props { requesterName?: string; therapistName?: string; connectUrl?: string }

const Email = ({ requesterName = 'there', therapistName = 'Your therapist', connectUrl = 'https://theralinkapp.me' }: Props) => (
  <Html lang="en"><Head /><Preview>{therapistName} accepted your session request</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{therapistName} would like to connect</Heading>
        <Text style={text}>Hi {requesterName}, good news. {therapistName} has accepted your request through {SITE}.</Text>
        <Text style={text}>Use the link below to set up your free {SITE} account (clients are always free) and connect with them. They'll be in touch by email to schedule your first session.</Text>
        <Section style={{ textAlign: 'center', margin: '28px 0' }}>
          <Button href={connectUrl} style={button}>Connect with {therapistName}</Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>{SITE}. A quieter place for the days between sessions.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `${d?.therapistName ?? 'Your therapist'} accepted your session request`,
  displayName: 'Client. session request accepted',
  previewData: { requesterName: 'Alex', therapistName: 'Dr. Sarah Johnson', connectUrl: 'https://theralinkapp.me/invite/abc' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

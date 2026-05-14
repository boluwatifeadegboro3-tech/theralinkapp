import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props { requesterName?: string; therapistName?: string; note?: string }

const Email = ({ requesterName = 'there', therapistName = 'The therapist', note = '' }: Props) => (
  <Html lang="en"><Head /><Preview>Update on your session request</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>An update on your request</Heading>
        <Text style={text}>Hi {requesterName}, thanks for reaching out through {SITE}.</Text>
        <Text style={text}>Unfortunately, {therapistName} isn't taking new clients right now.</Text>
        {note && <Text style={text}>{note}</Text>}
        <Text style={text}>You may want to try one of the UK directories at <a href="https://theralinkapp.me/find-support" style={{ color: '#2d4a3a' }}>theralinkapp.me/find-support</a> — they list far more therapists than we currently do.</Text>
        <Hr style={hr} />
        <Text style={footer}>Wishing you well. {SITE}.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Update on your session request',
  displayName: 'Client — session request declined',
  previewData: { requesterName: 'Alex', therapistName: 'Dr. Sarah Johnson', note: '' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

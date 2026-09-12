import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props { clientName?: string; therapistName?: string }

const Email = ({ clientName = 'there', therapistName = 'The therapist' }: Props) => (
  <Html lang="en"><Head /><Preview>An update on your connection request</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>An update on your request</Heading>
        <Text style={text}>Hi {clientName}, {therapistName} isn't able to take on new clients right now and has declined your connection request.</Text>
        <Text style={text}>You can find another therapist any time from the Find a Therapist page on {SITE}.</Text>
        <Hr style={hr} />
        <Text style={footer}>{SITE}. A quieter place for the days between sessions.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: () => `An update on your connection request`,
  displayName: 'Client. connection request declined',
  previewData: { clientName: 'Alex', therapistName: 'Dr. Sarah Johnson' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

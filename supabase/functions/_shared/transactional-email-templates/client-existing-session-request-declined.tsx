import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props { clientName?: string; therapistName?: string; note?: string; openUrl?: string }

const Email = ({ clientName = 'there', therapistName = 'Your therapist', note = '', openUrl = 'https://theralinkapp.me/my-therapist' }: Props) => (
  <Html lang="en"><Head /><Preview>An update on your session request</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>That time didn't work</Heading>
        <Text style={text}>Hi {clientName}, {therapistName} isn't able to make the time you requested.</Text>
        {note && <Text style={text}>"{note}"</Text>}
        <Text style={text}>You can request a different time from your therapist page.</Text>
        <Section style={{ textAlign: 'center', margin: '28px 0' }}>
          <Button href={openUrl} style={button}>Request another time</Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>{SITE}. A quieter place for the days between sessions.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: () => `An update on your session request`,
  displayName: 'Client. existing session request declined',
  previewData: { clientName: 'Alex', therapistName: 'Dr. Sarah Johnson', note: 'That slot no longer works. can we find another time?', openUrl: 'https://theralinkapp.me/my-therapist' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

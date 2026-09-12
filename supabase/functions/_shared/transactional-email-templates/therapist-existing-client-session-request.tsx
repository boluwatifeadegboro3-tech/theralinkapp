import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props {
  therapistName?: string
  clientName?: string
  proposedTime?: string
  note?: string
  openUrl?: string
}

const Email = ({ therapistName = 'there', clientName = 'Your client', proposedTime = '', note = '', openUrl = 'https://theralinkapp.me/therapist?tab=requests' }: Props) => (
  <Html lang="en"><Head /><Preview>{clientName} requested a session time</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New session request</Heading>
        <Text style={text}>Hi {therapistName}, {clientName} has requested a session time.</Text>
        <Section style={card}>
          {proposedTime && (<><Text style={label}>Requested time</Text><Text style={value}>{proposedTime}</Text></>)}
          {note && (<><Text style={label}>Their note</Text><Text style={value}>{note}</Text></>)}
        </Section>
        <Section style={{ textAlign: 'center', margin: '28px 0' }}>
          <Button href={openUrl} style={button}>Confirm or decline</Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>{SITE}. Clinical responsibility stays with you.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `${d?.clientName ?? 'A client'} requested a session time`,
  displayName: 'Therapist. existing client session request',
  previewData: { therapistName: 'Sarah', clientName: 'Alex', proposedTime: 'Tue, 14 Sep, 3:00 PM', note: 'Could we do a bit earlier if possible?', openUrl: 'https://theralinkapp.me/therapist?tab=requests' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const card = { background: '#f7f4ef', border: '1px solid #d8e0d6', borderRadius: '12px', padding: '16px 20px' }
const label = { fontSize: '11px', textTransform: 'uppercase' as const, letterSpacing: '0.06em', color: '#6b7a6b', margin: '8px 0 2px' }
const value = { fontSize: '14px', color: '#2d2d2d', margin: '0 0 6px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

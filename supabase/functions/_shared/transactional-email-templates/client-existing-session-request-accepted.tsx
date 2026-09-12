import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props { clientName?: string; therapistName?: string; proposedTime?: string; openUrl?: string }

const Email = ({ clientName = 'there', therapistName = 'Your therapist', proposedTime = '', openUrl = 'https://theralinkapp.me/my-therapist' }: Props) => (
  <Html lang="en"><Head /><Preview>{therapistName} confirmed your session</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Your session is confirmed</Heading>
        <Text style={text}>Hi {clientName}, {therapistName} confirmed your requested session{proposedTime ? ` for ${proposedTime}` : ''}.</Text>
        <Section style={{ textAlign: 'center', margin: '28px 0' }}>
          <Button href={openUrl} style={button}>View session details</Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>{SITE}. A quieter place for the days between sessions.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `${d?.therapistName ?? 'Your therapist'} confirmed your session`,
  displayName: 'Client. existing session request accepted',
  previewData: { clientName: 'Alex', therapistName: 'Dr. Sarah Johnson', proposedTime: 'Tue, 14 Sep, 3:00 PM', openUrl: 'https://theralinkapp.me/my-therapist' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '22px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

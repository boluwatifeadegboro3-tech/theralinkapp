import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props {
  therapistName?: string
  therapistEmail?: string
  modality?: string
  region?: string
  bio?: string
  accreditationBody?: string
  accreditationNumber?: string
  reviewUrl?: string
}

const Email = ({ therapistName = 'A therapist', therapistEmail, modality, region, bio, accreditationBody, accreditationNumber, reviewUrl = 'https://theralinkapp.me/admin/moderation' }: Props) => (
  <Html lang="en">
    <Head />
    <Preview>New therapist listing awaiting approval</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New listing for review</Heading>
        <Text style={text}>{therapistName} has submitted a public listing on {SITE}.</Text>
        <Section style={card}>
          {therapistEmail && (<><Text style={label}>Email</Text><Text style={value}>{therapistEmail}</Text></>)}
          {modality && (<><Text style={label}>Modality</Text><Text style={value}>{modality}</Text></>)}
          {region && (<><Text style={label}>Region</Text><Text style={value}>{region}</Text></>)}
          {bio && (<><Text style={label}>Public bio</Text><Text style={value}>{bio}</Text></>)}
          {accreditationBody && (<><Text style={label}>Accreditation</Text><Text style={value}>{accreditationBody}{accreditationNumber ? ` — ${accreditationNumber}` : ''}</Text></>)}
        </Section>
        <Section style={{ textAlign: 'center', margin: '28px 0' }}>
          <Button href={reviewUrl} style={button}>Open moderation queue</Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>You're receiving this because you're an admin on {SITE}.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `New listing for review: ${d?.therapistName ?? 'pending'}`,
  displayName: 'Admin — new listing for review',
  previewData: { therapistName: 'Dr. Sarah Johnson', therapistEmail: 'sarah@example.com', modality: 'Integrative', region: 'London', bio: 'A short bio.', accreditationBody: 'BACP', accreditationNumber: '123456' },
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

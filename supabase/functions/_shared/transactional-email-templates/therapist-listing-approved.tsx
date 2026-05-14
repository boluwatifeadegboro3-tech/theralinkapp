import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE = 'Theralink'

interface Props { therapistName?: string; publicUrl?: string }

const Email = ({ therapistName = 'there', publicUrl = 'https://theralinkapp.me/find-support' }: Props) => (
  <Html lang="en"><Head /><Preview>You're now listed on Theralink's Find a therapist page</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>You're listed</Heading>
        <Text style={text}>Hi {therapistName}, your public listing on {SITE} has been approved.</Text>
        <Text style={text}>New clients can now find you on the Find a therapist page and request an initial session.</Text>
        <Section style={{ textAlign: 'center', margin: '28px 0' }}>
          <Button href={publicUrl} style={button}>View your listing</Button>
        </Section>
        <Text style={text}>You can edit any of your details from <strong>Settings → Discoverability</strong> at any time. Edits are re-reviewed before going live again.</Text>
        <Hr style={hr} />
        <Text style={footer}>{SITE}. Clinical responsibility stays with you.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: "You're now listed on Theralink",
  displayName: 'Therapist listing approved',
  previewData: { therapistName: 'Sarah', publicUrl: 'https://theralinkapp.me/find-support' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px', maxWidth: '560px' }
const h1 = { fontSize: '24px', color: '#2d4a3a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#2d2d2d', lineHeight: '1.6', margin: '0 0 16px' }
const button = { background: '#3a5a4a', color: '#f7f4ef', padding: '12px 24px', borderRadius: '999px', textDecoration: 'none', fontSize: '14px' }
const hr = { borderColor: '#e6e6e6', margin: '24px 0' }
const footer = { fontSize: '12px', color: '#888', textAlign: 'center' as const }

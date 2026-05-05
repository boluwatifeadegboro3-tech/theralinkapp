import * as React from 'npm:react@18.3.1'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Theralink'

interface Props {
  applicantName?: string
  applicantEmail?: string
  submittedAt?: string
  reviewUrl?: string
}

const TherapistApplicationSubmittedEmail = ({
  applicantName = 'A new therapist',
  applicantEmail,
  submittedAt,
  reviewUrl = 'https://theralinkapp.me/admin',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New therapist application from {applicantName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>New therapist application</Heading>
        <Text style={text}>
          {applicantName} has submitted a therapist application on {SITE_NAME}.
        </Text>
        <Section style={card}>
          <Text style={label}>Applicant</Text>
          <Text style={value}>{applicantName}</Text>
          {applicantEmail && (
            <>
              <Text style={label}>Email</Text>
              <Text style={value}>{applicantEmail}</Text>
            </>
          )}
          {submittedAt && (
            <>
              <Text style={label}>Submitted</Text>
              <Text style={value}>{submittedAt}</Text>
            </>
          )}
        </Section>
        <Section style={{ textAlign: 'center', margin: '28px 0' }}>
          <Button href={reviewUrl} style={button}>
            Review application
          </Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>
          You're receiving this because you're an admin on {SITE_NAME}.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: TherapistApplicationSubmittedEmail,
  subject: (d: Record<string, any>) =>
    `New therapist application: ${d?.applicantName ?? 'pending review'}`,
  displayName: 'Therapist application submitted (admin)',
  previewData: {
    applicantName: 'Dr. Sarah Johnson',
    applicantEmail: 'sarah@example.com',
    submittedAt: 'May 5, 2026, 14:32 UTC',
    reviewUrl: 'https://theralinkapp.me/admin',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
}
const container = { padding: '32px 24px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', fontWeight: '600', color: '#1a1a1a', margin: '0 0 20px' }
const text = { fontSize: '15px', color: '#4a4a4a', lineHeight: '1.6', margin: '0 0 16px' }
const card = {
  backgroundColor: '#f6f8f7',
  borderRadius: '10px',
  padding: '20px 24px',
  margin: '20px 0',
}
const label = { fontSize: '12px', color: '#888', margin: '8px 0 2px', textTransform: 'uppercase' as const, letterSpacing: '0.04em' }
const value = { fontSize: '15px', color: '#1a1a1a', margin: '0 0 8px', fontWeight: '500' }
const button = {
  backgroundColor: '#357a5b',
  color: '#ffffff',
  padding: '12px 28px',
  borderRadius: '8px',
  textDecoration: 'none',
  fontSize: '15px',
  fontWeight: '600',
  display: 'inline-block',
}
const hr = { borderColor: '#eeeeee', margin: '24px 0' }
const footer = { fontSize: '13px', color: '#888888', margin: '0', lineHeight: '1.5' }

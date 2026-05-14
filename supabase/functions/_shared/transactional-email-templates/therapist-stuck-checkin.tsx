import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Theralink'

interface Props {
  therapistFirstName?: string
}

const TherapistStuckCheckinEmail = ({ therapistFirstName }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>What got in the way?</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>
          {therapistFirstName ? `Hi ${therapistFirstName},` : 'Hi there,'}
        </Heading>
        <Text style={text}>
          You signed up a week ago but haven&apos;t added a client yet — totally normal,
          and not the kind of thing I&apos;d hassle you about. I just wanted to ask one
          honest question: <strong>what got in the way?</strong>
        </Text>
        <Text style={text}>
          Was it pricing? Time? Something about how {SITE_NAME} looked? I read every
          reply personally and your answer genuinely shapes what we build next.
        </Text>
        <Text style={text}>
          Quiet Mode is now live too — if &quot;another tool buzzing at me&quot; is the
          blocker, you can mute everything except safety flags from your settings.
        </Text>
        <Text style={footer}>— The {SITE_NAME} team</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: TherapistStuckCheckinEmail,
  subject: 'What got in the way?',
  displayName: 'Therapist — 7d stuck check-in',
  previewData: { therapistFirstName: 'Sam' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '24px 28px', maxWidth: '560px' }
const h1 = { fontSize: '20px', fontWeight: 600, color: '#1e3a2f', margin: '0 0 16px' }
const text = { fontSize: '15px', lineHeight: '1.55', color: '#1e3a2f', margin: '0 0 14px' }
const footer = { fontSize: '13px', color: '#6b7570', margin: '24px 0 0' }

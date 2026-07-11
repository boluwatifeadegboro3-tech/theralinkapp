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
  subject: "You're now listed on Theralink"
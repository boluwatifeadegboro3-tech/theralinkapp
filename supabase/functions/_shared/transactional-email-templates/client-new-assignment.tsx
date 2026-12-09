/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  clientName?: string
  therapistName?: string
  title?: string
  instructions?: string
  dueDate?: string
  openUrl?: string
}

const Email = ({ clientName, therapistName, title, instructions, dueDate, openUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{therapistName || 'Your therapist'} shared something for you on Theralink</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={eyebrow}>Theralink</Text>
        <Heading style={h1}>You have something new to work on</Heading>
        <Text style={text}>
          {clientName ? `Hi ${clientName},` : 'Hi there,'} {therapistName || 'Your therapist'} has
          shared a new piece of work with you.
        </Text>
        <Text style={card}>
          <strong>{title || 'New assignment'}</strong>
          {instructions ? <><br />{instructions}</> : null}
          {dueDate ? <><br />Due {dueDate}</> : null}
        </Text>
        <Button style={button} href={openUrl || 'https://theralinkapp.me/my-therapist?tab=between'}>
          Open in Theralink
        </Button>
        <Text style={muted}>
          Take it at your own pace. Anything you write stays private unless you choose to share it.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Your therapist shared something new with you',
  displayName: 'Client: new assignment',
  previewData: {
    clientName: 'Sam',
    therapistName: 'Dr Amelia Fry',
    title: 'Evening wind-down practice',
    instructions: 'Try this on two evenings before our next session.',
    dueDate: '12 September',
    openUrl: 'https://theralinkapp.me/dashboard',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif' }
const container = { padding: '28px 26px', maxWidth: '560px' }
const eyebrow = {
  fontSize: '11px',
  letterSpacing: '0.1em',
  textTransform: 'uppercase' as const,
  color: '#8a8a7a',
  margin: '0 0 12px',
}
const h1 = { fontSize: '22px', color: '#1e1e18', margin: '0 0 12px', lineHeight: '1.3' }
const text = { fontSize: '15px', color: '#3d3d34', lineHeight: '1.6', margin: '0 0 16px' }
const card = {
  fontSize: '14.5px',
  color: '#1e1e18',
  lineHeight: '1.6',
  background: '#f0ede6',
  borderRadius: '12px',
  padding: '16px',
  margin: '0 0 20px',
}
const button = {
  backgroundColor: '#2d4a3e',
  color: '#ffffff',
  borderRadius: '999px',
  padding: '12px 22px',
  fontSize: '14px',
  textDecoration: 'none',
  display: 'inline-block',
}
const muted = { fontSize: '12.5px', color: '#8a8a7a', lineHeight: '1.6', margin: '20px 0 0' }

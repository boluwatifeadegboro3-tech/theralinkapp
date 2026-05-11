/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as unreadMessageNotification } from './unread-message-notification.tsx'
import { template as earlyAccessWelcome } from './early-access-welcome.tsx'
import { template as therapistApplicationSubmitted } from './therapist-application-submitted.tsx'
import { template as therapistWalkthroughOffer } from './therapist-walkthrough-offer.tsx'
import { template as therapistStuckCheckin } from './therapist-stuck-checkin.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'unread-message-notification': unreadMessageNotification,
  'early-access-welcome': earlyAccessWelcome,
  'therapist-application-submitted': therapistApplicationSubmitted,
  'therapist-walkthrough-offer': therapistWalkthroughOffer,
  'therapist-stuck-checkin': therapistStuckCheckin,
}

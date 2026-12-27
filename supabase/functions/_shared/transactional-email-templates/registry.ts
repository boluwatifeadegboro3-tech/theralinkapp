/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import type { EmailVoice } from '../email-say.ts'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>, voice: EmailVoice) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as unreadMessageNotification } from './unread-message-notification.tsx'
import { template as earlyAccessWelcome } from './early-access-welcome.tsx'

import { template as therapistApplicationSubmitted } from './therapist-application-submitted.tsx'
import { template as therapistWalkthroughOffer } from './therapist-walkthrough-offer.tsx'
import { template as therapistStuckCheckin } from './therapist-stuck-checkin.tsx'
import { template as therapistDiscoverabilityNudge } from './therapist-discoverability-nudge.tsx'
import { template as therapistListingApproved } from './therapist-listing-approved.tsx'
import { template as therapistListingRejected } from './therapist-listing-rejected.tsx'
import { template as therapistNewSessionRequest } from './therapist-new-session-request.tsx'
import { template as therapistNewConnectionRequest } from './therapist-new-connection-request.tsx'
import { template as clientSessionRequestAccepted } from './client-session-request-accepted.tsx'
import { template as clientSessionRequestDeclined } from './client-session-request-declined.tsx'
import { template as therapistExistingClientSessionRequest } from './therapist-existing-client-session-request.tsx'
import { template as clientExistingSessionRequestAccepted } from './client-existing-session-request-accepted.tsx'
import { template as clientExistingSessionRequestDeclined } from './client-existing-session-request-declined.tsx'
import { template as clientConnectionRequestAccepted } from './client-connection-request-accepted.tsx'
import { template as clientConnectionRequestDeclined } from './client-connection-request-declined.tsx'
import { template as externalClientInvite } from './external-client-invite.tsx'
import { template as therapistClientInvite } from './therapist-client-invite.tsx'
import { template as clientInvitesTherapist } from './client-invites-therapist.tsx'
import { template as clientNewAssignment } from './client-new-assignment.tsx'
import { template as weeklyRecap } from './weekly-recap.tsx'
import { template as accountDeleted } from './account-deleted.tsx'
import { template as appNotification } from './app-notification.tsx'
import { template as dailyMoment } from './daily-moment.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'unread-message-notification': unreadMessageNotification,
  'app-notification': appNotification,
  'daily-moment': dailyMoment,
  'early-access-welcome': earlyAccessWelcome,
  
  'therapist-application-submitted': therapistApplicationSubmitted,
  'therapist-walkthrough-offer': therapistWalkthroughOffer,
  'therapist-stuck-checkin': therapistStuckCheckin,
  'therapist-discoverability-nudge': therapistDiscoverabilityNudge,
  'therapist-listing-approved': therapistListingApproved,
  'therapist-listing-rejected': therapistListingRejected,
  'therapist-new-session-request': therapistNewSessionRequest,
  'therapist-new-connection-request': therapistNewConnectionRequest,
  'client-session-request-accepted': clientSessionRequestAccepted,
  'client-session-request-declined': clientSessionRequestDeclined,
  'therapist-existing-client-session-request': therapistExistingClientSessionRequest,
  'client-existing-session-request-accepted': clientExistingSessionRequestAccepted,
  'client-existing-session-request-declined': clientExistingSessionRequestDeclined,
  'client-connection-request-accepted': clientConnectionRequestAccepted,
  'client-connection-request-declined': clientConnectionRequestDeclined,
  'external-client-invite': externalClientInvite,
  'therapist-client-invite': therapistClientInvite,
  'client-invites-therapist': clientInvitesTherapist,
  'client-new-assignment': clientNewAssignment,
  'weekly-recap': weeklyRecap,
  'account-deleted': accountDeleted,
}

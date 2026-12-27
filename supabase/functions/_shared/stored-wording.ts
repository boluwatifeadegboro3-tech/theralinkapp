// Notifications are saved in English when they happen, by database triggers
// and by functions. This lists that wording exactly, with {{gaps}} for names,
// times and amounts, so email-say.ts can show each one in the reader's
// language in emails, phone alerts and on the Notifications screen.
// Changing a notification's wording? Change it here and in email-words too:
// until then the new wording is shown in English.
export const STORED_WORDING: readonly string[] = [
  // People without a name, and the phone alert that hides a message's words
  'A client', 'Your client', 'A new client', 'Your therapist', 'The therapist', 'A therapist', 'Someone',
  'Open Theralink to read it.',
  // Connecting
  'Invitation accepted', 'A client accepted your invitation.', 'A client has accepted your invitation.',
  '{{name}} accepted your invitation.', '{{name}} (example client) accepted your invitation. No email was sent.',
  'Invitation declined', '{{name}} declined your invitation.',
  'New therapist invitation', '{{name}} has invited you to connect on Theralink.',
  'New connection request', '{{name}} would like to connect with you.',
  'New client connected', 'A client has accepted your connection.',
  'Connection request update', '{{name}} accepted your connection request.', '{{name}} declined your connection request.',
  'Your therapist has responded to your request.',
  'Connection request accepted', 'Your therapist accepted your connection request.',
  'Your therapist accepted your connection', 'You can now message and book sessions.',
  'Connection request expired', 'Your connection request expired without a response. You can send a new one anytime.',
  'Your therapist joined', '{{name}} accepted your invitation on Theralink.',
  'A client tried to connect', "Someone tried to connect with you, but your plan's client list is full. Upgrade your plan to accept new clients.",
  'An invitation is waiting for you', '{{name}} invited you to connect, but your client list is full. The invitation stays open, and you can accept it as soon as there is room.',
  'A therapist you were waiting for is accepting new clients', 'They have reopened to new clients. You can now send a connection request.',
  // Messages, sharing and care
  'New message from a client', 'New message from your therapist', 'Support replied to your ticket',
  'A client submitted their intake form', 'Their presenting concerns and background are ready for you to review before your next session.',
  'A client updated their intake form', 'Review the changes before your next session.',
  'A client completed what you shared', 'Assignment',
  'Your therapist shared something for you', 'A short practice for between sessions',
  'New exercise assigned', 'Your therapist assigned you something new to try.',
  'Due today from your therapist', 'Due tomorrow from your therapist', 'Something your therapist shared',
  'Your therapist made you a coping plan', 'Your coping plan was updated', 'Open it any time from My therapist.',
  'Client risk alert', 'A client check-in or message needs your attention.',
  'A client changed their safety plan', 'Open it to see what is new.',
  'Look at a safety conversation again', 'You planned to come back to it today.',
  // Sessions
  'New session request', '{{name}} requested a session on {{when}}', 'A client has requested a session.',
  'Your session is confirmed', 'Your therapist accepted your session request.',
  'Session request update',
  'A session request has closed', 'It was not answered before the time asked for. Anything the client paid is refunded in full.',
  'Your session request has closed', 'Your therapist did not answer before the time you asked for. You can ask for another time, and anything you paid is refunded in full.',
  'Your client requested a reschedule', 'Your therapist requested a reschedule', 'A session was cancelled',
  '{{name}} asked to reschedule the session on {{when}}.', '{{name}} asked to cancel the session on {{when}}.',
  'Your therapist proposed a time', 'Pick a time that works for your next session.',
  'Client accepted a proposed time', 'Client declined proposed times',
  'Your session is tomorrow', "Anything you want to bring up? Add it to your list so it isn't forgotten.",
  'Session tomorrow', 'Their "Before next session" summary is ready when you are.',
  'Your therapist booked a video session', 'The join button appears on your home screen 10 minutes before it starts.',
  // Money
  'Payment received', '{{name}} paid {{amount}} for the session on {{date}}.',
  'Your refund is on its way', 'We have refunded {{amount}} for the session on {{date}}. It usually reaches your card in 5 to 10 working days.',
  // Therapist applications
  'Your application was approved', 'You can now be discovered by clients in the marketplace.',
  'Application update', 'Please review your application details.',
  'Your application needs a little more', 'Please add: {{list}}. Then we can finish checking it.',
  'name and title', 'registration', 'years of experience', 'photo ID', 'profile photo', 'bio, areas and languages', 'education and training', 'support between sessions',
  // Reminders people chose
  'Time to check in', '{{name}}, two minutes to record how today has been.', 'two minutes to record how today has been.',
  'Your focus is ready to review', '"{{focus}}" — see what changed.',
  'Your week in review', '1 check-in this week. See what they show.', '{{count}} check-ins this week. See what they show.', 'A quiet week. Take a look at where things stand.',
  'A full week of check-ins', 'Seven days in a row — a real milestone. See how the week looked.',
  'How did it go?', 'Tell us what happened, and see what to try next.',
  'A moment for today',
  'Morning Stabilization', 'Before today gets loud. take 60 seconds to stabilize.',
  'Midday Reset', 'Quick reset before the afternoon takes over.',
  'Night Spiral Intercept', 'Before your thoughts start looping. stabilize.',
  // Circles
  'Circle session today', 'Circle session tomorrow',
  'Your circle "{{circle}}" meets today at {{time}}.', 'Your circle "{{circle}}" meets tomorrow at {{time}}.',
  // Milestones
  'Achievement unlocked', 'You unlocked a new achievement.',
  'First Step', 'Complete your first check-in', 'Week Warrior', 'Check in 7 days in a row', 'Monthly Master', 'Check in 30 days in a row',
  'Track Starter', 'Complete your first track module', 'Track Explorer', 'Complete 10 modules', 'Track Champion', 'Complete an entire track',
  'Circle Member', 'Join your first peer circle', 'Skill Seeker', 'Practice 5 different skills', 'Skill Master', 'Practice skills 20 times',
  'Early Bird', 'Check in before 8 AM', 'Night Owl', 'Check in after 10 PM', 'Consistent', 'Check in 3 consecutive days',
]

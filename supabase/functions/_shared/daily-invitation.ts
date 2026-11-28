/** Rotation changes invitations, never invents anything about the recipient. */
const INVITATIONS = [
  ['A little space for yourself', 'What feels most present today?', 'A good day, a difficult day, or an ordinary one: you can record it as it is.'],
  ['How is your day feeling?', 'What would support you today?', 'You do not need a problem to check in. Notice your energy, feelings, and what you need.'],
  ['Pause without a performance', 'How are you feeling beneath the to-do list?', 'There is no right answer and no target to reach. Take a moment if it feels useful.'],
  ['Notice what matters today', 'What has been on your mind?', 'You can name one feeling or share more. Choose how much you want to write.'],
  ['A check-in at your pace', 'What feels manageable right now?', 'Let your check-in reflect your actual day, not what you think it should look like.'],
  ['Room for the good and the difficult', 'What would you like to remember about today?', 'Small pleasures, mixed feelings and hard moments all have a place here.'],
  ['Your day does not need a scorecard', 'What do you need more or less of?', 'Rest, company, a little space, or simply being heard: you can start with what you need.'],
  ['A moment to notice yourself', 'How is your energy today?', 'No need to turn the answer into another task. Recording how you feel is enough.'],
  ['Check in, without catching up', 'What is taking up space today?', 'You can return without explaining an absence or making up missed days.'],
  ['Make room for an honest answer', 'What has felt helpful or hard?', 'A check-in can hold both. You do not have to decide whether the whole day was good or bad.'],
  ['An ordinary day counts too', 'What is your day like so far?', 'Calm, uneventful moments belong in your story as much as the difficult ones.'],
  ['Time for your own perspective', 'What would you like someone to understand?', 'Write as much or as little as feels comfortable. Your check-in stays private under your sharing choices.'],
  ['A softer pause today', 'What could wait while you check in?', 'Only check in if now suits you. This invitation is not a deadline.'],
  ['Start wherever you are', 'How are things for you today?', 'You do not need the perfect words. One honest sentence is a valid place to begin.'],
] as const;

export function dailyInvitation(date: string | Date) {
  const time = new Date(date).getTime();
  const day = Number.isFinite(time) ? Math.floor(time / 86400000) : 0;
  const [subject, heading, body] = INVITATIONS[((day % INVITATIONS.length) + INVITATIONS.length) % INVITATIONS.length];
  return { subject, heading, body };
}
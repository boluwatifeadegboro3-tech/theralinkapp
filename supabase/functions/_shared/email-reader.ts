// Whose language an email is written in. Every lookup that fails gives
// English: an email in the wrong language still has to arrive.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { emailLanguage, ENGLISH_READER, voiceFor, type EmailVoice, type Reader } from './email-say.ts'
import { EMAIL_WORDS } from './email-words/index.ts'

const AVAILABLE = ['en', ...Object.keys(EMAIL_WORDS)]

async function read(column: 'id' | 'email', value: string | null | undefined): Promise<Reader | null> {
  const wanted = column === 'email' ? String(value ?? '').trim().toLowerCase() : value
  if (!wanted) return null
  try {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: person, error } = await db.from('profiles').select('id, timezone').eq(column, wanted).limit(1).maybeSingle()
    if (error) throw error
    if (!person) return null
    const { data: prefs, error: prefsError } = await db.from('user_preferences').select('language').eq('user_id', person.id).maybeSingle()
    if (prefsError) throw prefsError
    return { language: emailLanguage(prefs?.language, AVAILABLE), timezone: person.timezone ?? null }
  } catch (e) {
    console.error('email language lookup failed', e instanceof Error ? e.message : (e as { message?: string })?.message)
    return null
  }
}

export const voiceOf = (reader: Reader): EmailVoice => voiceFor(reader, EMAIL_WORDS[reader.language])
export const voiceInLanguage = (code: string | null | undefined): EmailVoice =>
  voiceOf({ language: emailLanguage(code, AVAILABLE), timezone: null })

export const readerForUser = (userId: string | null | undefined) => read('id', userId)

/** For someone without an account, `invitedBy` (a user id) lends their language: people invite people they can talk to. */
export async function voiceForEmail(email: string, invitedBy?: string | null): Promise<EmailVoice> {
  const own = await read('email', email)
  if (own) return voiceOf(own)
  const inviter = await read('id', invitedBy)
  return voiceOf(inviter ? { language: inviter.language, timezone: null } : ENGLISH_READER)
}
export const voiceForUser = async (userId: string): Promise<EmailVoice> => voiceOf((await readerForUser(userId)) ?? ENGLISH_READER)

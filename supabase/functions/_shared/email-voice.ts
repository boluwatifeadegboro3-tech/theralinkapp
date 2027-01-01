// The translated words behind emails, alerts and the fixed texts functions send
// back to the app, for a language already known. Reads nothing from the database.
import { emailLanguage, voiceFor, type EmailVoice, type Reader } from './email-say.ts'
import { EMAIL_WORDS } from './email-words/index.ts'

export const AVAILABLE = ['en', ...Object.keys(EMAIL_WORDS)]

export const voiceOf = (reader: Reader): EmailVoice => voiceFor(reader, EMAIL_WORDS[reader.language])
export const voiceInLanguage = (code: string | null | undefined): EmailVoice =>
  voiceOf({ language: emailLanguage(code, AVAILABLE), timezone: null })

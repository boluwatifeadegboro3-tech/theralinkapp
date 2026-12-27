// Puts emails, alerts and stored notifications into the reader's language.
// No imports, so the app's own screens and tests read the same rules. The
// English is written where it is used; email-words/<lang>.ts holds the rest.

/** English text -> the same text in one language. */
export type EmailWords = Record<string, string>
export type Values = Record<string, string | number>

export interface Reader { language: string; timezone: string | null }
export const ENGLISH_READER: Reader = { language: 'en', timezone: null }

const RIGHT_TO_LEFT = new Set(['ar', 'he', 'fa', 'ur'])

/** Used where a name is not known. German keeps its capital: "Ihr" there means "your", said politely. */
const UNNAMED = ['Your therapist', 'The therapist', 'A therapist', 'Your client', 'A client', 'A new client', 'Someone']

/** "Your therapist" loses its capital inside a sentence; a person's name never does. */
function fillNames(text: string, values: Values, words: EmailWords | undefined, language: string): string {
  const unnamed = new Set(UNNAMED.map((name) => words?.[name] ?? name))
  return text.replace(/{{(\w+)}}/g, (whole, name, at: number) => {
    if (!(name in values)) return whole
    const value = String(values[name])
    const starts = /(^|[.!?…¿¡:]\s*["“„«»‘’”]*\s*)$/.test(text.slice(0, at))
    return starts || language === 'de' || !unnamed.has(value) ? value : value[0].toLocaleLowerCase(language) + value.slice(1)
  })
}

/** The app language behind a saved code: 'fr-FR' is 'fr', 'zh-HK' is 'zh-TW'. English when it is not one of ours. */
export function emailLanguage(code: string | null | undefined, available: readonly string[]): string {
  if (typeof code !== 'string' || !code) return 'en'
  const named = code
    .replace(/^tl(?=$|-)/i, 'fil')
    .replace(/^(nb|nn)(?=$|-)/i, 'no')
    .replace(/^zh-(hant(-.*)?|hk|mo)$/i, 'zh-TW')
  const known = (value: string) => available.find((l) => l.toLowerCase() === value.toLowerCase())
  return known(named) ?? known(named.split('-')[0]) ?? 'en'
}

/** The app language in a sign-in link's return address (`?lang=fr`), however deeply it is encoded. */
export function languageInLink(...links: (string | null | undefined)[]): string | null {
  for (const link of links) {
    let text = String(link ?? '')
    for (let i = 0; i < 3; i++) {
      const found = /[?&]lang=([A-Za-z]{2,3}(?:-[A-Za-z]{2,4})?)(?=$|[&#])/.exec(text)
      if (found) return found[1]
      try { text = decodeURIComponent(text) } catch { break }
    }
  }
  return null
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "5 Jan 2027", as the database writes a day, in the reader's language. */
function dayInWords(value: string, language: string): string {
  const m = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(value)
  const month = m ? MONTHS.indexOf(m[2]) : -1
  if (!m || month < 0) return value
  return dateText(new Date(Date.UTC(Number(m[3]), month, Number(m[1]))), language, 'UTC', { day: 'numeric', month: 'long', year: 'numeric' })
}

function dateText(date: Date, language: string, timezone: string | null, options: Intl.DateTimeFormatOptions): string {
  const locale = language === 'en' ? 'en-GB' : language === 'no' ? 'nb' : language
  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: timezone || 'UTC' }).format(date)
  } catch {
    return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(date)
  }
}

// Notification sentences with a name, time or number in them, longest first so
// the most exact one is tried before a looser one.
const patterns = new WeakMap<EmailWords, { english: string; names: string[]; match: RegExp }[]>()

function patternsOf(words: EmailWords) {
  let list = patterns.get(words)
  if (!list) {
    list = Object.keys(words)
      .filter((english) => english.includes('{{'))
      // Needs a few fixed words, or "Hi {{name}}," would claim sentences people wrote.
      .filter((english) => english.replace(/{{\w+}}/g, '').trim().length > 12)
      .sort((a, b) => b.length - a.length)
      .map((english) => {
        const names: string[] = []
        const source = english.split(/({{\w+}})/).map((part) => {
          const name = /^{{(\w+)}}$/.exec(part)?.[1]
          if (!name) return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          names.push(name)
          return '([\\s\\S]{1,300}?)'
        }).join('')
        return { english, names, match: new RegExp(`^${source}$`) }
      })
    patterns.set(words, list)
  }
  return list
}

/** "registration, photo ID": every item must be ours, though one item may itself hold a comma. */
function listItems(parts: string[], words: EmailWords): string | null {
  const out: string[] = []
  for (let i = 0; i < parts.length;) {
    let taken = 0
    for (let end = parts.length; end > i && !taken; end--) {
      const item = parts.slice(i, end).join(', ')
      if (Object.prototype.hasOwnProperty.call(words, item)) { out.push(words[item]); taken = end - i }
    }
    if (!taken) return null
    i += taken
  }
  return out.join(', ')
}

/**
 * A notification was saved in English when it happened. Shows it in the
 * reader's language when its wording is one of ours, and leaves anything else,
 * such as words a person wrote, exactly as it is.
 */
export function storedText(text: string, words: EmailWords | undefined, language: string): string {
  if (!text || !words || language === 'en') return text
  if (Object.prototype.hasOwnProperty.call(words, text)) return words[text]
  for (const { english, names, match } of patternsOf(words)) {
    const found = match.exec(text)
    if (!found) continue
    const values: Values = {}
    names.forEach((name, i) => {
      const value = found[i + 1]
      values[name] = listItems(value.split(', '), words) ?? dayInWords(value, language)
    })
    return fillNames(words[english], values, words, language)
  }
  return text
}

/** Everything a template needs to write to one reader. */
export interface EmailVoice {
  lang: string
  dir: 'ltr' | 'rtl'
  /** The side text starts from, for the few places email needs it named. */
  start: 'left' | 'right'
  say: (english: string, values?: Values) => string
  /** "Hi Sam," or a greeting without a name when there is none. */
  hi: (name?: string | null) => string
  /** A notification saved in English. */
  stored: (text: string) => string
  /** A moment in time, in the reader's own time zone, with the zone named. */
  when: (iso: string | null | undefined) => string
  day: (iso: string | null | undefined) => string
}

export function voiceFor(reader: Reader, words?: EmailWords): EmailVoice {
  const lang = words ? reader.language : 'en'
  const dir = RIGHT_TO_LEFT.has(lang) ? 'rtl' : 'ltr'
  const say = (english: string, values: Values = {}) => fillNames(words?.[english] ?? english, values, words, lang)
  const date = (iso: string | null | undefined, zone: string | null, options: Intl.DateTimeFormatOptions) => {
    const at = /^\d{4}-\d{2}-\d{2}/.test(iso ?? '') ? new Date(iso!) : null
    return at && Number.isFinite(at.getTime()) ? dateText(at, lang, zone, options) : ''
  }
  return {
    lang, dir, start: dir === 'rtl' ? 'right' : 'left', say,
    hi: (name) => (name && name !== 'there' ? say('Hi {{name}},', { name }) : say('Hello,')),
    stored: (text) => storedText(text, words, lang),
    when: (iso) => date(iso, reader.timezone, { weekday: 'short', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }),
    // A bare day ("2027-01-05") is the same day everywhere.
    day: (iso) => date(iso, /^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') ? 'UTC' : reader.timezone, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  }
}

export const ENGLISH_VOICE = voiceFor(ENGLISH_READER)

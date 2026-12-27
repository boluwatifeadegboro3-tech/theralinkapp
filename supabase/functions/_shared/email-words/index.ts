import arWords from './ar.ts'
import bnWords from './bn.ts'
import daWords from './da.ts'
import deWords from './de.ts'
import elWords from './el.ts'
import esWords from './es.ts'
import faWords from './fa.ts'
import fiWords from './fi.ts'
import filWords from './fil.ts'
import frWords from './fr.ts'
import haWords from './ha.ts'
import heWords from './he.ts'
import hiWords from './hi.ts'
import idWords from './id.ts'
import igWords from './ig.ts'
import itWords from './it.ts'
import jaWords from './ja.ts'
import koWords from './ko.ts'
import msWords from './ms.ts'
import neWords from './ne.ts'
import nlWords from './nl.ts'
import noWords from './no.ts'
import plWords from './pl.ts'
import ptWords from './pt.ts'
import ptptWords from './pt-PT.ts'
import ruWords from './ru.ts'
import svWords from './sv.ts'
import swWords from './sw.ts'
import taWords from './ta.ts'
import teWords from './te.ts'
import thWords from './th.ts'
import trWords from './tr.ts'
import ukWords from './uk.ts'
import urWords from './ur.ts'
import viWords from './vi.ts'
import yoWords from './yo.ts'
import zhWords from './zh.ts'
import zhtwWords from './zh-TW.ts'

/** Every language but English, which is written where it is used. */
export const EMAIL_WORDS: Record<string, Record<string, string>> = {
  ar: arWords,
  bn: bnWords,
  da: daWords,
  de: deWords,
  el: elWords,
  es: esWords,
  fa: faWords,
  fi: fiWords,
  fil: filWords,
  fr: frWords,
  ha: haWords,
  he: heWords,
  hi: hiWords,
  id: idWords,
  ig: igWords,
  it: itWords,
  ja: jaWords,
  ko: koWords,
  ms: msWords,
  ne: neWords,
  nl: nlWords,
  no: noWords,
  pl: plWords,
  pt: ptWords,
  'pt-PT': ptptWords,
  ru: ruWords,
  sv: svWords,
  sw: swWords,
  ta: taWords,
  te: teWords,
  th: thWords,
  tr: trWords,
  uk: ukWords,
  ur: urWords,
  vi: viWords,
  yo: yoWords,
  zh: zhWords,
  'zh-TW': zhtwWords,
}

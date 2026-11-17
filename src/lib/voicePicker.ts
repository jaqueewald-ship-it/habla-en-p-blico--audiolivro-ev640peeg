import type { VoiceGender } from '@/types/guide'

/**
 * Voice picking for the Spanish narration.
 *
 * The list of voices varies per device/browser, and `getVoices()` may arrive
 * asynchronously (voiceschanged). This module maps known voice names to a
 * gender (accent/spacing-insensitive) and, when the device exposes only ONE
 * Spanish voice with no detectable gender, treats that voice as an audible
 * fallback for BOTH genders (flagged via matchedGender=false so the UI can
 * explain the limitation instead of failing silently).
 */

const stripAccents = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

// Common Spanish TTS voice names, by gender. Checked against the WHOLE voice
// name (some engines prefix "Microsoft " or a locale tag like
// "es-ES-HelenaNeural").
const FEMALE_VOICE_HINTS = [
  // Windows / Microsoft
  'sabina',
  'helena',
  'monica',
  'elvira',
  'laura',
  'paulina',
  'esperanza',
  // Google
  'google espanol', // Google español: female voice in Chrome/Android
  // Microsoft Edge "Natural"/neural names
  'dalia',
  'salome',
  'elvira',
  'isidora',
  'abril',
  'rena',
  // Other engines (Amazon/AWB, Ivona, Samsung, etc.)
  'conchita',
  'lucia',
  'penelope',
  'soledad',
  'ximena',
  'catalina',
  'renata',
  'alba',
  'camila',
  'isabela',
  'marisol',
  'luciana',
  'francisca',
  'estrella',
  'lupe',
  'angelica',
  'valentina',
  'matilde',
  'dolores',
  'teresa',
  'carmen',
  'rosa',
  'ana',
  'maria',
  'eva',
  'vera',
  'lidia',
  'nuria',
  'irene',
  'alicia',
  'clara',
  'gabriela',
  'victoria',
  'beatriz',
  'sofia',
  'daniela',
  'paula',
  'raquel',
  'noelia',
  'marlene',
  'yolanda',
  'trinidad',
  'paloma',
  'tania',
  'karina',
  'lorena',
  'maribel',
  'rocio',
  'salma',
  // Microsoft Edge neural (female)
  'ximena',
  'yelena',
  'isabella',
  'elsa',
  'ines',
  'dalia',
]

const MALE_VOICE_HINTS = [
  // Windows / Microsoft
  'jorge',
  'pablo',
  'diego',
  'javier',
  'carlos',
  'juan',
  'gonzalo',
  'alvaro',
  'mateo',
  'tomas',
  'lorenzo',
  'gerardo',
  'andres',
  'liberto',
  'elias',
  'lior',
  'nil',
  'saul',
  'teo',
  'dario',
  'jose',
  'miguel',
  'antonio',
  // Other engines
  'enrique',
  'ricardo',
  'felipe',
  'tomas',
  'luis',
  'pedro',
  'alberto',
  'rafael',
  'sergio',
  'ivan',
  'mario',
  'arturo',
  'emilio',
  'julio',
  'ramon',
  'victor',
  'hector',
  'alejandro',
  'francisco',
  'manuel',
  'raul',
  'daniel',
  'david',
  'santiago',
  'joaquin',
  'salvador',
  'hugo',
  'alonso',
  'pelayo',
  'arnau',
  'gerard',
  'saul',
  'teodor',
]

// Preferred default per gender — used only to break ties WITHIN that gender's
// own candidate list (pickVoice never mixes the two lists).
const FEMALE_DEFAULTS = [
  'microsoft sabina',
  'google espanol',
  'microsoft helena',
  'microsoft dalia',
  'monica',
  'paulina',
  'helena',
]
const MALE_DEFAULTS = [
  'microsoft jorge',
  'microsoft alvaro',
  'jorge',
  'pablo',
  'diego',
  'javier',
  'gerard',
  'arnau',
]

const QUALITY_HINTS = ['natural', 'neural', 'google', 'premium', 'enhanced', 'siri', 'microsoft']

export const isSpanishVoice = (v: SpeechSynthesisVoice): boolean => /^es(\b|-|_)/i.test(v.lang)

export const matchesGender = (v: SpeechSynthesisVoice, gender: VoiceGender): boolean => {
  const name = stripAccents(v.name)
  const hints = gender === 'femenina' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS
  // Word-boundary match: 'luis' must NOT match "Luisa", 'juan' not "Juana".
  return hints.some((hint) => new RegExp(`(^|[^a-z0-9])${hint}($|[^a-z0-9])`).test(name))
}

export interface VoicePickResult {
  voice: SpeechSynthesisVoice | null
  /** true when a voice matching the requested gender was actually found */
  matchedGender: boolean
}

const pickBestFrom = (
  candidates: SpeechSynthesisVoice[],
  defaults: string[],
): SpeechSynthesisVoice | null => {
  const byQuality = candidates.find((v) => {
    const n = stripAccents(v.name)
    return QUALITY_HINTS.some((q) => n.includes(q))
  })
  if (byQuality) return byQuality
  const byDefault = candidates.find((v) => {
    const n = stripAccents(v.name)
    return defaults.some((d) => n.includes(stripAccents(d)))
  })
  if (byDefault) return byDefault
  return candidates[0] ?? null
}

/**
 * Pick the best available Spanish voice for the requested gender.
 * Never throws; returns matchedGender=false when the device has no voice of
 * that gender so the UI can be honest about it instead of faking a change.
 *
 * Special case: when the device has exactly ONE Spanish voice with no
 * detectable gender (very common on Chrome/Android, e.g. "Google español"),
 * that voice is returned for BOTH genders — it is the only audible option,
 * so failing would leave the user with no narration at all.
 */
export const pickVoice = (
  allVoices: SpeechSynthesisVoice[],
  gender: VoiceGender,
): VoicePickResult => {
  const spanish = allVoices.filter(isSpanishVoice)
  if (spanish.length === 0) return { voice: null, matchedGender: false }

  const gendered = spanish.filter((v) => matchesGender(v, gender))
  if (gendered.length > 0) {
    return {
      voice: pickBestFrom(gendered, gender === 'femenina' ? FEMALE_DEFAULTS : MALE_DEFAULTS),
      matchedGender: true,
    }
  }

  // Single Spanish voice, gender undetectable: use it for both genders.
  if (spanish.length === 1) {
    return { voice: spanish[0], matchedGender: false }
  }

  // No gendered voice: fall back to the best generic Spanish voice.
  return { voice: pickBestFrom(spanish, []), matchedGender: false }
}

/** How many Spanish voices exist per gender on this device (for honest UI). */
export const countVoicesByGender = (allVoices: SpeechSynthesisVoice[]) => {
  const spanish = allVoices.filter(isSpanishVoice)
  return {
    femenina: spanish.filter((v) => matchesGender(v, 'femenina')).length,
    masculina: spanish.filter((v) => matchesGender(v, 'masculina')).length,
    total: spanish.length,
  }
}

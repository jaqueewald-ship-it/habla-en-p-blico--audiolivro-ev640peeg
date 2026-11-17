import type { VoiceGender } from '@/types/guide'

/**
 * Voice picking for the Spanish narration.
 *
 * The list of voices varies per device/browser, and `getVoices()` may arrive
 * asynchronously (voiceschanged). This module maps known voice names to a
 * gender (accent/spacing-insensitive), and — crucially — KEEPS the two gender
 * preference lists DISJOINT: no voice name may appear as a default for both
 * genders, otherwise switching gender silently keeps the same audible voice.
 */

const stripAccents = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const FEMALE_VOICE_HINTS = [
  'sabina',
  'helena',
  'monica',
  'elvira',
  'laura',
  'paulina',
  'dalia',
  'salome',
  'camila',
  'isabela',
  'marisol',
  'esperanza',
  'lucia',
  'elena',
  'conda',
  'estrella',
  'lupe',
  'angelica',
  'soledad',
  'ximena',
  'catalina',
  'renata',
  'alba',
  'abril',
]

const MALE_VOICE_HINTS = [
  'jorge',
  'diego',
  'paulo',
  'pablo',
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
]

const FEMALE_DEFAULTS = ['microsoft sabina', 'monica', 'paulina', 'helena']
// NOTE: the two DEFAULTS lists are DISJOINT on purpose. The old code had
// 'google español' in BOTH lists, so on devices whose only Spanish voice is
// "Google español" (typical Chrome/Android) both genders resolved to the same
// audible voice and the switch did nothing. When only one Spanish voice
// exists, we do NOT pretend otherwise — the UI reports the limitation.
const MALE_DEFAULTS = ['microsoft jorge', 'jorge', 'pablo', 'diego', 'javier']

const QUALITY_HINTS = ['natural', 'google', 'microsoft', 'premium', 'enhanced', 'siri']

export const isSpanishVoice = (v: SpeechSynthesisVoice): boolean =>
  v.lang.toLowerCase().startsWith('es') || v.lang.toLowerCase().startsWith('es-')

export const matchesGender = (v: SpeechSynthesisVoice, gender: VoiceGender): boolean => {
  const name = stripAccents(v.name)
  const hints = gender === 'femenina' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS
  return hints.some((hint) => name.includes(hint))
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

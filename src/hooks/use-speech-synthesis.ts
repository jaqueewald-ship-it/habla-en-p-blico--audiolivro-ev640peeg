import { useState, useEffect, useRef, useCallback } from 'react'
import type { VoiceGender } from '@/types/guide'

export interface ParagraphItem {
  id: string
  sectionTitle: string
  text: string
  globalIndex: number
}

// Well-known Spanish TTS voice names mapped to a gender.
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
]

const matchesGender = (v: SpeechSynthesisVoice, gender: VoiceGender): boolean => {
  const name = v.name.toLowerCase()
  const hints = gender === 'femenina' ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS
  return hints.some((hint) => name.includes(hint))
}

const FEMALE_DEFAULTS = ['google español', 'microsoft sabina', 'monica', 'paulina', 'helena']
const MALE_DEFAULTS = ['google español', 'jorge', 'diego', 'pablo', 'paulo']

interface UseSpeechSynthesisProps {
  paragraphs: ParagraphItem[]
  initialIndex?: number
  initialRate?: number
  initialVoiceGender?: VoiceGender
  onParagraphChange?: (index: number) => void
  onCompleted?: () => void
}

export const useSpeechSynthesis = ({
  paragraphs,
  initialIndex = 0,
  initialRate = 1.0,
  initialVoiceGender = 'femenina',
  onParagraphChange,
  onCompleted,
}: UseSpeechSynthesisProps) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [playbackRate, setPlaybackRate] = useState(initialRate)
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(initialVoiceGender)
  const [isSupported, setIsSupported] = useState(true)

  const isMountedRef = useRef(true)
  const currentIndexRef = useRef(currentIndex)
  currentIndexRef.current = currentIndex

  const isPlayingRef = useRef(isPlaying)
  isPlayingRef.current = isPlaying

  const playbackRateRef = useRef(playbackRate)
  playbackRateRef.current = playbackRate

  const voiceGenderRef = useRef(voiceGender)
  voiceGenderRef.current = voiceGender

  // Synchronous mirror of the voice state, so an in-flight narration can be
  // restarted with the NEW voice immediately (state updates come one render later).
  const voiceRef = useRef<SpeechSynthesisVoice | null>(voice)
  voiceRef.current = voice

  // Pick the best available Spanish voice for the requested gender.
  // Falls back to the previous voice (never breaks) when the device has no
  // voice of that gender.
  const pickVoice = useCallback(
    (allVoices: SpeechSynthesisVoice[], gender: VoiceGender): SpeechSynthesisVoice | null => {
      const spanishVoices = allVoices.filter(
        (v) => v.lang.startsWith('es-') || v.lang.toLowerCase() === 'es',
      )
      if (spanishVoices.length === 0) return null

      const gendered = spanishVoices.filter((v) => matchesGender(v, gender))
      const defaults = gender === 'femenina' ? FEMALE_DEFAULTS : MALE_DEFAULTS

      const best =
        gendered.find(
          (v) =>
            v.name.includes('Natural') ||
            v.name.includes('Google') ||
            v.name.includes('Microsoft') ||
            v.name.includes('Premium'),
        ) ||
        gendered.find((v) => defaults.some((d) => v.name.toLowerCase().includes(d))) ||
        gendered[0]

      return best || null
    },
    [],
  )

  // Select a good Spanish voice
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false)
      return
    }

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      if (!voices || voices.length === 0) return

      // Prefer a voice matching the chosen gender; if none exists on this
      // device, keep a high-quality Spanish voice as fallback.
      const genderedVoice = pickVoice(voices, voiceGenderRef.current)

      const spanishVoices = voices.filter(
        (v) => v.lang.startsWith('es-') || v.lang.toLowerCase() === 'es',
      )

      const bestVoice =
        genderedVoice ||
        spanishVoices.find(
          (v) =>
            v.name.includes('Natural') ||
            v.name.includes('Google') ||
            v.name.includes('Microsoft') ||
            v.name.includes('Premium'),
        ) ||
        spanishVoices.find(
          (v) =>
            v.lang.startsWith('es-ES') || v.lang.startsWith('es-MX') || v.lang.startsWith('es-US'),
        ) ||
        spanishVoices[0] ||
        voices[0]

      if (bestVoice) {
        setVoice(bestVoice)
      }
    }

    updateVoices()
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = updateVoices
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [pickVoice])

  // Sync initial index if paragraphs or initialIndex changes
  useEffect(() => {
    setCurrentIndex(initialIndex)
  }, [initialIndex])

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsPlaying(false)
    setIsPaused(false)
  }, [])

  const speakParagraph = useCallback(
    (index: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
      if (index < 0 || index >= paragraphs.length) {
        stop()
        if (index >= paragraphs.length && onCompleted) {
          onCompleted()
        }
        return
      }

      window.speechSynthesis.cancel()

      const paragraph = paragraphs[index]
      if (!paragraph || !paragraph.text.trim()) {
        if (index + 1 < paragraphs.length) {
          speakParagraph(index + 1)
        }
        return
      }

      const utterance = new SpeechSynthesisUtterance(paragraph.text)
      utterance.lang = 'es-ES'
      utterance.rate = playbackRateRef.current

      if (voiceRef.current) {
        utterance.voice = voiceRef.current
      }

      utterance.onstart = () => {
        if (!isMountedRef.current) return
        setIsPlaying(true)
        setIsPaused(false)
        setCurrentIndex(index)
        if (onParagraphChange) {
          onParagraphChange(index)
        }
      }

      utterance.onend = () => {
        if (!isMountedRef.current) return
        if (isPlayingRef.current) {
          const nextIdx = index + 1
          if (nextIdx < paragraphs.length) {
            speakParagraph(nextIdx)
          } else {
            setIsPlaying(false)
            setIsPaused(false)
            if (onCompleted) {
              onCompleted()
            }
          }
        }
      }

      utterance.onerror = (event) => {
        // 'interrupted' or 'canceled' are normal when user skips or pauses
        if (event.error === 'interrupted' || event.error === 'canceled') {
          return
        }
        console.warn('Speech error event:', event)
        if (isPlayingRef.current && index + 1 < paragraphs.length) {
          speakParagraph(index + 1)
        }
      }

      try {
        window.speechSynthesis.speak(utterance)
      } catch (e) {
        console.error('Speech synthesis speak failed:', e)
      }
    },
    [paragraphs, onParagraphChange, onCompleted, stop],
  )

  const play = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

    if (isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
      setIsPlaying(true)
      return
    }

    setIsPlaying(true)
    setIsPaused(false)
    speakParagraph(currentIndexRef.current)
  }, [isPaused, speakParagraph])

  const pause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    if (isPlaying) {
      window.speechSynthesis.pause()
      setIsPaused(true)
      setIsPlaying(false)
    }
  }, [isPlaying])

  const goToParagraph = useCallback(
    (targetIndex: number) => {
      const safeIndex = Math.max(0, Math.min(targetIndex, paragraphs.length - 1))
      setCurrentIndex(safeIndex)
      if (isPlayingRef.current) {
        speakParagraph(safeIndex)
      } else {
        if (onParagraphChange) {
          onParagraphChange(safeIndex)
        }
      }
    },
    [paragraphs.length, speakParagraph, onParagraphChange],
  )

  const nextParagraph = useCallback(() => {
    if (currentIndex < paragraphs.length - 1) {
      goToParagraph(currentIndex + 1)
    }
  }, [currentIndex, paragraphs.length, goToParagraph])

  const previousParagraph = useCallback(() => {
    if (currentIndex > 0) {
      goToParagraph(currentIndex - 1)
    }
  }, [currentIndex, goToParagraph])

  const changeRate = useCallback(
    (newRate: number) => {
      setPlaybackRate(newRate)
      playbackRateRef.current = newRate
      if (isPlayingRef.current) {
        speakParagraph(currentIndexRef.current)
      }
    },
    [speakParagraph],
  )

  const changeVoiceGender = useCallback(
    (gender: VoiceGender) => {
      setVoiceGender(gender)
      voiceGenderRef.current = gender

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

      const allVoices = window.speechSynthesis.getVoices()
      if (!allVoices || allVoices.length === 0) return

      const next = pickVoice(allVoices, gender)
      // No voice of the requested gender on this device: keep current voice.
      if (!next) return

      const changed = !voiceRef.current || next.voiceURI !== voiceRef.current.voiceURI
      voiceRef.current = next
      setVoice(next)

      // If narrating, restart the current paragraph with the new voice.
      if (isPlayingRef.current && changed) {
        speakParagraph(currentIndexRef.current)
      }
    },
    [pickVoice, speakParagraph],
  )

  useEffect(() => {
    return () => {
      isMountedRef.current = false
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  return {
    isSupported,
    isPlaying,
    isPaused,
    currentIndex,
    playbackRate,
    voiceName: voice?.name || 'Voz por defecto en Español',
    voiceGender,
    play,
    pause,
    stop,
    nextParagraph,
    previousParagraph,
    goToParagraph,
    changeRate,
    changeVoiceGender,
  }
}

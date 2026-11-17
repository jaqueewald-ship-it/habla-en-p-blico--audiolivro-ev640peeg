import { useState, useEffect, useRef, useCallback } from 'react'
import type { VoiceGender } from '@/types/guide'
import { pickVoice, countVoicesByGender, matchesGender } from '@/lib/voicePicker'

export interface ParagraphItem {
  id: string
  sectionTitle: string
  text: string
  globalIndex: number
}

export interface VoiceAvailability {
  femenina: number
  masculina: number
  total: number
  /** whether the CURRENT voice actually corresponds to the selected gender */
  currentMatchesGender: boolean
  /** true once the browser has delivered a non-empty voice list */
  ready: boolean
}

interface UseSpeechSynthesisProps {
  paragraphs: ParagraphItem[]
  initialIndex?: number
  initialRate?: number
  initialVoiceGender?: VoiceGender
  onParagraphChange?: (index: number) => void
  onCompleted?: () => void
}

// Chrome ignores (or glitches) a speak() issued in the same tick as cancel();
// a small delay after cancel() makes the restart reliable.
const RESPEAK_DELAY_MS = 80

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
  const [availability, setAvailability] = useState<VoiceAvailability>({
    femenina: 0,
    masculina: 0,
    total: 0,
    currentMatchesGender: false,
    ready: false,
  })

  const isMountedRef = useRef(true)
  const currentIndexRef = useRef(currentIndex)
  currentIndexRef.current = currentIndex

  const isPlayingRef = useRef(isPlaying)
  isPlayingRef.current = isPlaying

  const isPausedRef = useRef(isPaused)
  isPausedRef.current = isPaused

  const playbackRateRef = useRef(playbackRate)
  playbackRateRef.current = playbackRate

  const voiceGenderRef = useRef(voiceGender)
  voiceGenderRef.current = voiceGender

  // Synchronous mirrors, so an in-flight narration restarts with the NEW
  // settings immediately (state updates come one render later).
  const voiceRef = useRef<SpeechSynthesisVoice | null>(voice)
  voiceRef.current = voice

  // Guard against the cancel() race: when we cancel the current utterance to
  // restart (rate/gender change, skip), the old utterance's onend/onerror
  // still fire. Each restart bumps the generation; stale handlers do nothing,
  // so the old chain can never queue the NEXT paragraph over the new one.
  const speakGenerationRef = useRef(0)

  // Keep a strong reference to the live utterance (Chrome GC quirk).
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const respeakTimerRef = useRef<number | null>(null)

  const refreshAvailability = useCallback((v: SpeechSynthesisVoice | null) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const all = window.speechSynthesis.getVoices()
    const counts = countVoicesByGender(all)
    setAvailability({
      ...counts,
      currentMatchesGender: !!v && matchesGender(v, voiceGenderRef.current),
      ready: all.length > 0,
    })
  }, [])

  const clearRespeakTimer = () => {
    if (respeakTimerRef.current !== null) {
      window.clearTimeout(respeakTimerRef.current)
      respeakTimerRef.current = null
    }
  }

  // Guarantee that EVERY utterance gets a voice defined: if the async voice
  // selection has not run yet (user pressed play immediately), pick one
  // synchronously from whatever getVoices() currently returns.
  const ensureVoice = (): SpeechSynthesisVoice | null => {
    if (voiceRef.current) return voiceRef.current
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
    const voices = window.speechSynthesis.getVoices()
    if (!voices || voices.length === 0) return null
    const pick = pickVoice(voices, voiceGenderRef.current)
    const best =
      pick.voice || voices.find((v) => v.lang.toLowerCase().startsWith('es')) || voices[0]
    if (best) {
      voiceRef.current = best
      setVoice(best)
      refreshAvailability(best)
    }
    return voiceRef.current
  }

  // Select a good Spanish voice (async on most browsers, via voiceschanged)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false)
      return
    }

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      if (!voices || voices.length === 0) return

      const pick = pickVoice(voices, voiceGenderRef.current)
      const bestVoice =
        pick.voice || voices.find((v) => v.lang.toLowerCase().startsWith('es')) || voices[0]

      if (bestVoice) {
        setVoice(bestVoice)
        refreshAvailability(bestVoice)
      }
    }

    updateVoices()
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices)
    // Some browsers populate the list only after a short delay (and Chrome may
    // return an empty list on the first getVoices() call): retry a few times.
    const t1 = window.setTimeout(updateVoices, 250)
    const t2 = window.setTimeout(updateVoices, 1000)
    const t3 = window.setTimeout(updateVoices, 2500)

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.speechSynthesis.cancel()
    }
  }, [refreshAvailability])

  // Sync initial index if paragraphs or initialIndex changes
  useEffect(() => {
    setCurrentIndex(initialIndex)
  }, [initialIndex])

  const stop = useCallback(() => {
    speakGenerationRef.current += 1
    clearRespeakTimer()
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

      // Invalidate any in-flight utterance BEFORE cancelling, and defer the
      // new speak() to the next macrotask so cancel() has fully settled.
      speakGenerationRef.current += 1
      const generation = speakGenerationRef.current
      clearRespeakTimer()
      window.speechSynthesis.cancel()

      const paragraph = paragraphs[index]
      if (!paragraph || !paragraph.text.trim()) {
        if (index + 1 < paragraphs.length) {
          speakParagraph(index + 1)
        }
        return
      }

      const startUtterance = () => {
        if (!isMountedRef.current || generation !== speakGenerationRef.current) return

        const utterance = new SpeechSynthesisUtterance(paragraph.text)
        utterance.rate = playbackRateRef.current

        // ALWAYS define utterance.voice on every path (first play, resume,
        // skip, gender change). Falls back to lang hint only if the device
        // truly exposes no voices yet.
        const v = ensureVoice()
        if (v) {
          utterance.voice = v
          utterance.lang = v.lang || 'es-ES'
        } else {
          utterance.lang = navigator.language?.startsWith('es') ? navigator.language : 'es-ES'
        }

        utterance.onstart = () => {
          if (!isMountedRef.current || generation !== speakGenerationRef.current) return
          setIsPlaying(true)
          setIsPaused(false)
          setCurrentIndex(index)
          if (onParagraphChange) {
            onParagraphChange(index)
          }
        }

        utterance.onend = () => {
          if (!isMountedRef.current || generation !== speakGenerationRef.current) return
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
          // 'interrupted' or 'canceled' are normal when user skips/restarts
          if (event.error === 'interrupted' || event.error === 'canceled') {
            return
          }
          if (generation !== speakGenerationRef.current) return
          console.warn('Speech error event:', event)
          if (isPlayingRef.current && index + 1 < paragraphs.length) {
            speakParagraph(index + 1)
          }
        }

        currentUtteranceRef.current = utterance
        try {
          window.speechSynthesis.speak(utterance)
        } catch (e) {
          console.error('Speech synthesis speak failed:', e)
        }
      }

      respeakTimerRef.current = window.setTimeout(startUtterance, RESPEAK_DELAY_MS)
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
      if (!allVoices || allVoices.length === 0) {
        // Voice list not loaded yet: keep the gender; when voices arrive the
        // voiceschanged effect picks a voice for the (already updated) gender.
        refreshAvailability(voiceRef.current)
        return
      }

      const pick = pickVoice(allVoices, gender)
      refreshAvailability(pick.voice || voiceRef.current)

      if (!pick.voice) return

      const changed = !voiceRef.current || pick.voice.voiceURI !== voiceRef.current.voiceURI
      voiceRef.current = pick.voice
      setVoice(pick.voice)

      if (!changed) return

      if (isPlayingRef.current) {
        // Restart the current paragraph with the new voice, immediately.
        speakParagraph(currentIndexRef.current)
      } else if (isPausedRef.current) {
        // A paused utterance cannot change voice: drop it so that pressing
        // play restarts the current paragraph with the new voice.
        window.speechSynthesis.cancel()
        speakGenerationRef.current += 1
        setIsPaused(false)
        setIsPlaying(false)
      }
    },
    [speakParagraph, refreshAvailability],
  )

  // Apply the persisted gender when it arrives from localStorage (after the
  // first render — the hook's useState only sees the initial default).
  useEffect(() => {
    if (initialVoiceGender && initialVoiceGender !== voiceGenderRef.current) {
      changeVoiceGender(initialVoiceGender)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialVoiceGender])

  useEffect(() => {
    return () => {
      isMountedRef.current = false
      clearRespeakTimer()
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
    availability,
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

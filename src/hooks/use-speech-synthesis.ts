import { useState, useEffect, useRef, useCallback } from 'react'

export interface ParagraphItem {
  id: string
  sectionTitle: string
  text: string
  globalIndex: number
}

interface UseSpeechSynthesisProps {
  paragraphs: ParagraphItem[]
  initialIndex?: number
  initialRate?: number
  onParagraphChange?: (index: number) => void
  onCompleted?: () => void
}

export const useSpeechSynthesis = ({
  paragraphs,
  initialIndex = 0,
  initialRate = 1.0,
  onParagraphChange,
  onCompleted,
}: UseSpeechSynthesisProps) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [playbackRate, setPlaybackRate] = useState(initialRate)
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null)
  const [isSupported, setIsSupported] = useState(true)

  const isMountedRef = useRef(true)
  const currentIndexRef = useRef(currentIndex)
  currentIndexRef.current = currentIndex

  const isPlayingRef = useRef(isPlaying)
  isPlayingRef.current = isPlaying

  const playbackRateRef = useRef(playbackRate)
  playbackRateRef.current = playbackRate

  // Select a good Spanish voice
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsSupported(false)
      return
    }

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      if (!voices || voices.length === 0) return

      // Prioritize natural or neutral Spanish voices
      const spanishVoices = voices.filter(
        (v) => v.lang.startsWith('es-') || v.lang.toLowerCase() === 'es',
      )

      const bestVoice =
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
  }, [])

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

      if (voice) {
        utterance.voice = voice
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
    [paragraphs, voice, onParagraphChange, onCompleted, stop],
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
    play,
    pause,
    stop,
    nextParagraph,
    previousParagraph,
    goToParagraph,
    changeRate,
  }
}

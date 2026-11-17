import { AudiobookProgress, VoiceGender } from '@/types/guide'

const PROGRESS_KEY = 'habla_confianza_audiobook_progress'

const defaultProgress: AudiobookProgress = {
  lastChapterId: 'intro',
  lastParagraphIndex: 0,
  lastUpdated: Date.now(),
  completedChapters: [],
  completedDays: [],
  playbackRate: 1.0,
  voiceGender: 'femenina',
}

export const loadVoiceGender = (): VoiceGender => loadAudiobookProgress().voiceGender

export const saveVoiceGender = (gender: VoiceGender) => {
  saveAudiobookProgress({ voiceGender: gender })
}

export const loadAudiobookProgress = (): AudiobookProgress => {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return defaultProgress
    const parsed = JSON.parse(raw)
    return { ...defaultProgress, ...parsed }
  } catch (err) {
    console.error('Error loading audiobook progress:', err)
    return defaultProgress
  }
}

export const saveAudiobookProgress = (updates: Partial<AudiobookProgress>): AudiobookProgress => {
  try {
    const current = loadAudiobookProgress()
    const merged: AudiobookProgress = {
      ...current,
      ...updates,
      lastUpdated: Date.now(),
    }
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(merged))
    return merged
  } catch (err) {
    console.error('Error saving audiobook progress:', err)
    return defaultProgress
  }
}

export const markChapterCompleted = (chapterId: string) => {
  const current = loadAudiobookProgress()
  const completedChapters = Array.from(new Set([...current.completedChapters, chapterId]))
  saveAudiobookProgress({ completedChapters })
}

export const markDayCompleted = (dayNumber: number) => {
  const current = loadAudiobookProgress()
  const completedDays = Array.from(new Set([...current.completedDays, dayNumber]))
  saveAudiobookProgress({ completedDays })
}

export const isChapterCompleted = (chapterId: string): boolean => {
  const current = loadAudiobookProgress()
  return current.completedChapters.includes(chapterId)
}

export const isDayCompleted = (dayNumber: number): boolean => {
  const current = loadAudiobookProgress()
  return current.completedDays.includes(dayNumber)
}

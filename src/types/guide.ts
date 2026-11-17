export interface SectionContent {
  id: string
  title: string
  paragraphs: string[]
}

export interface DaySession {
  day: number
  title: string
  phase: string
  objective: string
  durationMinutes: number
  instructions: string[]
  narrationParagraphs: string[]
  registro?: {
    title: string
    prompt: string
    questions: string[]
  }
  checklist?: {
    title: string
    items: string[]
  }
}

export interface GuidePart {
  id: string
  number: number
  title: string
  subtitle: string
  category: 'parte' | 'ejemplos' | 'plan21' | 'extras'
  estimatedMinutes: number
  summary: string
  sections: SectionContent[]
}

export type VoiceGender = 'femenina' | 'masculina'

export interface AudiobookProgress {
  lastChapterId: string
  lastParagraphIndex: number
  lastUpdated: number
  completedChapters: string[]
  completedDays: number[]
  playbackRate: number
  voiceGender: VoiceGender
}

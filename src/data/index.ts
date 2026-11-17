import { guideParts } from './guideParts'
import { guideExamples } from './guideExamples'
import { guideExtras } from './guideExtras'
import { plan21Days } from './guidePlan21'
import { GuidePart } from '@/types/guide'

export { guideParts, guideExamples, guideExtras, plan21Days }

// Helpers
export const allGuideChapters: GuidePart[] = [...guideParts, ...guideExamples, ...guideExtras]

export const getChapterById = (id: string): GuidePart | undefined => {
  return allGuideChapters.find((c) => c.id === id)
}

export const getDayByNumber = (day: number) => {
  return plan21Days.find((d) => d.day === day)
}

export const convertDayToGuidePart = (dayNumber: number): GuidePart | undefined => {
  const day = getDayByNumber(dayNumber)
  if (!day) return undefined

  const sections = [
    {
      id: `day-${day.day}-narration`,
      title: 'Sesión Guiada de Audio',
      paragraphs: day.narrationParagraphs,
    },
    {
      id: `day-${day.day}-instrucciones`,
      title: 'Instrucciones Prácticas del Día',
      paragraphs: day.instructions,
    },
  ]

  if (day.registro) {
    sections.push({
      id: `day-${day.day}-registro`,
      title: day.registro.title,
      paragraphs: [
        day.registro.prompt,
        ...day.registro.questions.map((q, idx) => `Pregunta ${idx + 1}: ${q}`),
      ],
    })
  }

  if (day.checklist) {
    sections.push({
      id: `day-${day.day}-checklist`,
      title: day.checklist.title,
      paragraphs: [
        'Lista de comprobación para marcar tu avance de hoy:',
        ...day.checklist.items.map((item, idx) => `Punto ${idx + 1}: ${item}`),
      ],
    })
  }

  return {
    id: `dia-${day.day}`,
    number: day.day,
    title: day.title,
    subtitle: `${day.phase} · Objetivo: ${day.objective}`,
    category: 'plan21',
    estimatedMinutes: day.durationMinutes,
    summary: day.objective,
    sections,
  }
}

export const getNextAndPreviousContent = (
  currentId: string,
): {
  prev?: { id: string; title: string; route: string }
  next?: { id: string; title: string; route: string }
} => {
  if (currentId.startsWith('dia-')) {
    const currentDay = parseInt(currentId.replace('dia-', ''), 10)
    const prevDay = currentDay > 1 ? currentDay - 1 : undefined
    const nextDay = currentDay < 21 ? currentDay + 1 : undefined

    return {
      prev: prevDay
        ? {
            id: `dia-${prevDay}`,
            title: `Día ${prevDay}`,
            route: `/ouvir/dia-${prevDay}`,
          }
        : {
            id: 'parte-7',
            title: 'Parte 7',
            route: '/ouvir/parte-7',
          },
      next: nextDay
        ? {
            id: `dia-${nextDay}`,
            title: `Día ${nextDay}`,
            route: `/ouvir/dia-${nextDay}`,
          }
        : {
            id: 'ejemplo-1',
            title: 'Ejemplo 1',
            route: '/ouvir/ejemplo-1',
          },
    }
  }

  const index = allGuideChapters.findIndex((c) => c.id === currentId)
  if (index === -1) return {}

  const prev = index > 0 ? allGuideChapters[index - 1] : undefined
  const next = index < allGuideChapters.length - 1 ? allGuideChapters[index + 1] : undefined

  return {
    prev: prev ? { id: prev.id, title: prev.title, route: `/ouvir/${prev.id}` } : undefined,
    next: next ? { id: next.id, title: next.title, route: `/ouvir/${next.id}` } : undefined,
  }
}

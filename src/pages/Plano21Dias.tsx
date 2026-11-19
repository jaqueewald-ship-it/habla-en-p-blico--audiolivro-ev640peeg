import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  ClipboardList,
  ChevronRight,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { plan21Days } from '@/data/guidePlan21'
import {
  loadAudiobookProgress,
  isDayCompleted,
  loadVoiceGender,
  saveVoiceGender,
} from '@/lib/storage'
import { VoiceGenderSelect } from '@/components/VoiceGenderSelect'
import { AudiobookProgress, VoiceGender } from '@/types/guide'

export default function Plano21Dias() {
  const [selectedPhase, setSelectedPhase] = useState<'all' | '1' | '2' | '3'>('all')
  const [progress, setProgress] = useState<AudiobookProgress | null>(null)
  const [voiceGender, setVoiceGender] = useState<VoiceGender>('femenina')

  useEffect(() => {
    setProgress(loadAudiobookProgress())
    setVoiceGender(loadVoiceGender())
  }, [])

  const handleVoiceGenderChange = (gender: VoiceGender) => {
    setVoiceGender(gender)
    saveVoiceGender(gender)
  }

  const completedDaysCount = progress?.completedDays?.length || 0
  const completionPercentage = Math.round((completedDaysCount / 21) * 100)

  const phases = [
    {
      id: '1',
      title: 'Fase 1: Conciencia corporal y desactivación del miedo',
      days: 'Días 1 a 7',
      description:
        'Respiración diafragmática 4-4-4, postura de anclaje, desactivación de la autocrítica y primera intervención corta.',
    },
    {
      id: '2',
      title: 'Fase 2: Estructura del mensaje y técnicas de impacto',
      days: 'Días 8 a 14',
      description:
        'El gancho de 30 s, la regla de tres, PAS, microhistorias, contacto visual del faro y llamadas a la acción contundentes.',
    },
    {
      id: '3',
      title: 'Fase 3: Maestría escénica, agilidad y simulación real',
      days: 'Días 15 a 21',
      description:
        'Calentamiento vocal, método PREP para improvisar, protocolo PAR contra objeciones, mente en blanco y graduación.',
    },
  ]

  const filteredDays = plan21Days.filter((d) => {
    if (selectedPhase === 'all') return true
    if (selectedPhase === '1') return d.day >= 1 && d.day <= 7
    if (selectedPhase === '2') return d.day >= 8 && d.day <= 14
    if (selectedPhase === '3') return d.day >= 15 && d.day <= 21
    return true
  })

  return (
    <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 text-xs font-semibold">
          <Calendar className="w-3.5 h-3.5 text-blue-600" />
          Programa práctico diario
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">
          Plan de 21 días de entrenamiento
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-2xl leading-relaxed">
          Transforma tu comunicación con 10 a 15 minutos diarios de audio guiado en español. Cada
          día incluye la sesión narrada, el registro de reflexión y la lista de comprobación.
        </p>
      </div>

      {/* Card de Progresso do Plano */}
      <Card className="border-blue-200 dark:border-blue-900/50 bg-gradient-to-r from-blue-50/70 to-indigo-50/40 dark:from-blue-950/30 dark:to-indigo-950/20">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                Tu progreso en el programa de 21 días
              </h3>
              <p className="text-xs text-muted-foreground">
                {completedDaysCount} de 21 días completados
              </p>
            </div>
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
              {completionPercentage}%
            </span>
          </div>
          <Progress
            value={completionPercentage}
            className="h-2.5 bg-blue-200/60 dark:bg-blue-900/50 [&>div]:bg-blue-600"
          />

          {/* Seletor de gênero da voz — vale para a narração de todos os dias */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-muted-foreground">
              Voz de la narración (vale para todos los capítulos y días)
            </span>
            <VoiceGenderSelect value={voiceGender} onChange={handleVoiceGenderChange} />
          </div>
        </CardContent>
      </Card>

      {/* Tabs por Fase */}
      <div className="space-y-4">
        <Tabs
          value={selectedPhase}
          onValueChange={(val) => setSelectedPhase(val as typeof selectedPhase)}
          className="w-full"
        >
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 h-auto p-1 bg-muted/60">
            <TabsTrigger value="all" className="text-xs sm:text-sm py-2">
              Todos los 21 días
            </TabsTrigger>
            <TabsTrigger value="1" className="text-xs sm:text-sm py-2">
              Fase 1 (Días 1-7)
            </TabsTrigger>
            <TabsTrigger value="2" className="text-xs sm:text-sm py-2">
              Fase 2 (Días 8-14)
            </TabsTrigger>
            <TabsTrigger value="3" className="text-xs sm:text-sm py-2">
              Fase 3 (Días 15-21)
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Phase description banner */}
        {selectedPhase !== 'all' && (
          <div className="p-4 rounded-xl bg-card border text-xs sm:text-sm text-muted-foreground space-y-1">
            <span className="font-bold text-foreground block">
              {phases.find((p) => p.id === selectedPhase)?.title}
            </span>
            <p>{phases.find((p) => p.id === selectedPhase)?.description}</p>
          </div>
        )}
      </div>

      {/* Lista dos Dias */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDays.map((day) => {
          const dayId = `dia-${day.day}`
          const isDone = isDayCompleted(day.day)
          const isCurrent = progress?.lastChapterId === dayId

          return (
            <Card
              key={day.day}
              className={`transition-all hover:border-blue-500/50 hover:shadow-xs group flex flex-col justify-between ${
                isCurrent
                  ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
                  : isDone
                    ? 'border-emerald-300 dark:border-emerald-900/50'
                    : ''
              }`}
            >
              <CardContent className="p-5 space-y-4">
                {/* Header do Card */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isDone
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-5 h-5" /> : <span>{day.day}</span>}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-muted-foreground block">
                        Día {day.day}
                      </span>
                      <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        {day.phase.split(':')[0]}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 px-2 py-1 rounded-md">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{day.durationMinutes} min</span>
                  </div>
                </div>

                {/* Título e Objetivo */}
                <div className="space-y-1.5">
                  <h3 className="font-bold text-base text-foreground group-hover:text-blue-600 transition-colors">
                    {day.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <strong>Objetivo:</strong> {day.objective}
                  </p>
                </div>

                {/* Badges de componentes do dia */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-xs bg-background/50 border-border">
                    <BookOpen className="w-3 h-3 mr-1 text-amber-500" />
                    Sesión de audio
                  </Badge>
                  {day.registro && (
                    <Badge variant="outline" className="text-xs bg-background/50 border-border">
                      <ClipboardList className="w-3 h-3 mr-1 text-blue-500" />
                      Registro
                    </Badge>
                  )}
                  {day.checklist && (
                    <Badge variant="outline" className="text-xs bg-background/50 border-border">
                      <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-500" />
                      Lista de comprobación
                    </Badge>
                  )}
                </div>

                {/* Botão de Ação */}
                <div className="pt-2">
                  <Button
                    asChild
                    className={`w-full font-semibold flex items-center justify-center gap-2 ${
                      isDone
                        ? 'bg-muted text-foreground hover:bg-muted/80'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <Link to={`/ouvir/${dayId}`}>
                      <Play className="w-4 h-4 fill-current" />
                      <span>{isDone ? 'Escuchar de nuevo' : 'Escuchar la sesión del día'}</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

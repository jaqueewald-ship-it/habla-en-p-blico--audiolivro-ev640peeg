import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Play, CheckCircle2, Calendar, Sparkles, Award, ChevronRight, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { guideParts, guideExamples, guideExtras, plan21Days } from '@/data'
import { loadAudiobookProgress, isChapterCompleted } from '@/lib/storage'
import { AudiobookProgress } from '@/types/guide'

export default function Sumario() {
  const [activeTab, setActiveTab] = useState<'todos' | 'partes' | 'plan21' | 'ejemplos' | 'extras'>(
    'todos',
  )
  const [progress, setProgress] = useState<AudiobookProgress | null>(null)

  useEffect(() => {
    setProgress(loadAudiobookProgress())
  }, [])

  return (
    <div className="py-8 md:py-12 max-w-5xl mx-auto px-4 space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          Índice del audiolibro
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground">
          Índice general del contenido
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-2xl leading-relaxed">
          Elige cualquiera de las 7 partes de la guía, los ejemplos de discursos, los 21 días de
          entrenamiento diario o los extras para escuchar narrados en voz alta.
        </p>
      </div>

      {/* Filter Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as typeof activeTab)}
        className="w-full"
      >
        <TabsList className="grid grid-cols-2 sm:grid-cols-5 h-auto p-1 bg-muted/60">
          <TabsTrigger value="todos" className="text-xs sm:text-sm py-2">
            Todos
          </TabsTrigger>
          <TabsTrigger value="partes" className="text-xs sm:text-sm py-2">
            7 partes ({guideParts.length})
          </TabsTrigger>
          <TabsTrigger value="plan21" className="text-xs sm:text-sm py-2">
            Plan 21 días
          </TabsTrigger>
          <TabsTrigger value="ejemplos" className="text-xs sm:text-sm py-2">
            Ejemplos ({guideExamples.length})
          </TabsTrigger>
          <TabsTrigger value="extras" className="text-xs sm:text-sm py-2">
            Extras ({guideExtras.length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Conteúdo: 7 Partes */}
      {(activeTab === 'todos' || activeTab === 'partes') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center text-sm font-bold">
                7
              </span>
              Las 7 partes de la guía
            </h2>
            <span className="text-xs text-muted-foreground">
              Fundamentos de la comunicación y la oratoria
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {guideParts.map((part) => {
              const completed = isChapterCompleted(part.id)
              const isCurrent = progress?.lastChapterId === part.id

              return (
                <Card
                  key={part.id}
                  className={`transition-all hover:border-amber-500/50 hover:shadow-xs group ${
                    isCurrent ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20' : ''
                  }`}
                >
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 sm:gap-4 flex-1">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm ${
                          completed
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-muted text-muted-foreground group-hover:bg-amber-500/10 group-hover:text-amber-600'
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <span>{part.number === 0 ? 'Intro' : `P${part.number}`}</span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-base text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                            {part.title}
                          </h3>
                          {isCurrent && (
                            <Badge
                              variant="outline"
                              className="border-amber-500 text-amber-600 dark:text-amber-400 text-xs"
                            >
                              Te quedaste aquí
                            </Badge>
                          )}
                          <span className="text-xs text-muted-foreground">
                            ~{part.estimatedMinutes} min · {part.sections.length} secciones
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {part.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="w-full sm:w-auto flex items-center justify-end">
                      <Button
                        asChild
                        size="sm"
                        className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold"
                      >
                        <Link to={`/ouvir/${part.id}`} className="flex items-center gap-1.5">
                          <Play className="w-4 h-4 fill-slate-950" />
                          <span>Escuchar</span>
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      )}

      {/* Conteúdo: Plano de 21 Dias */}
      {(activeTab === 'todos' || activeTab === 'plan21') && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm font-bold">
                <Calendar className="w-4 h-4" />
              </span>
              Plan de 21 días de entrenamiento
            </h2>
            <Link
              to="/plano-21-dias"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
            >
              Ver página dedicada del plan <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-sm sm:text-base text-foreground">
                21 sesiones de audio guiado con ejercicios diarios
              </h3>
              <p className="text-xs text-muted-foreground max-w-xl leading-relaxed">
                Cada día incluye narración explicativa, instrucciones de la práctica, registro de
                reflexión guiado y lista de comprobación para marcar al completar.
              </p>
            </div>
            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white shrink-0">
              <Link to="/plano-21-dias" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Explorar los 21 días
              </Link>
            </Button>
          </div>

          {activeTab === 'plan21' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {plan21Days.map((day) => {
                const dayId = `dia-${day.day}`
                const completed = progress?.completedDays?.includes(day.day)

                return (
                  <Card
                    key={day.day}
                    className="hover:border-blue-500/50 transition-all hover:shadow-xs group"
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="secondary"
                          className={
                            completed
                              ? 'bg-emerald-500/15 text-emerald-600'
                              : 'bg-blue-500/10 text-blue-600'
                          }
                        >
                          Día {day.day}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {day.durationMinutes} min
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-foreground line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {day.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2">{day.objective}</p>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                      >
                        <Link
                          to={`/ouvir/${dayId}`}
                          className="flex items-center justify-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Escuchar sesión</span>
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* Conteúdo: Exemplos Completos */}
      {(activeTab === 'todos' || activeTab === 'ejemplos') && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-sm font-bold">
                <Award className="w-4 h-4" />
              </span>
              Ejemplos completos de discursos
            </h2>
            <span className="text-xs text-muted-foreground">
              Modelos narrados de discursos reales
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {guideExamples.map((ex) => {
              const isCurrent = progress?.lastChapterId === ex.id

              return (
                <Card
                  key={ex.id}
                  className={`transition-all hover:border-emerald-500/50 hover:shadow-xs group ${
                    isCurrent ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20' : ''
                  }`}
                >
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 sm:gap-4 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 font-bold text-sm">
                        <Play className="w-4 h-4 fill-emerald-600" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-base text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {ex.title}
                          </h3>
                          <span className="text-xs text-muted-foreground">
                            ~{ex.estimatedMinutes} min
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {ex.subtitle}
                        </p>
                      </div>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      <Link to={`/ouvir/${ex.id}`} className="flex items-center gap-1.5">
                        <Play className="w-4 h-4 fill-white" />
                        <span>Escuchar modelo</span>
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      )}

      {/* Conteúdo: Extras da Guia */}
      {(activeTab === 'todos' || activeTab === 'extras') && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b pb-2">
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center text-sm font-bold">
                +
              </span>
              Extras de la guía y listas de emergencia
            </h2>
            <span className="text-xs text-muted-foreground">
              Herramientas de apoyo y consulta rápida
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {guideExtras.map((extra) => {
              const isCurrent = progress?.lastChapterId === extra.id

              return (
                <Card
                  key={extra.id}
                  className={`transition-all hover:border-purple-500/50 hover:shadow-xs group ${
                    isCurrent ? 'border-purple-500 bg-purple-50/40 dark:bg-purple-950/20' : ''
                  }`}
                >
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 sm:gap-4 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 font-bold text-sm">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-base text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {extra.title}
                          </h3>
                          <span className="text-xs text-muted-foreground">
                            ~{extra.estimatedMinutes} min
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {extra.subtitle}
                        </p>
                      </div>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="w-full sm:w-auto border-purple-200 hover:bg-purple-50 dark:hover:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-semibold"
                    >
                      <Link to={`/ouvir/${extra.id}`} className="flex items-center gap-1.5">
                        <Play className="w-4 h-4 fill-current" />
                        <span>Escuchar extra</span>
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

import { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Volume2,
  Calendar,
  CheckCircle2,
  ListRestart,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Sparkles,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getChapterById,
  convertDayToGuidePart,
  getNextAndPreviousContent,
  getDayByNumber,
} from '@/data'
import { useSpeechSynthesis, ParagraphItem } from '@/hooks/use-speech-synthesis'
import { VoiceGenderSelect } from '@/components/VoiceGenderSelect'
import {
  loadAudiobookProgress,
  saveAudiobookProgress,
  markChapterCompleted,
  markDayCompleted,
  loadVoiceGender,
  saveVoiceGender,
} from '@/lib/storage'
import { GuidePart, VoiceGender } from '@/types/guide'

export default function OuvirCapitulo() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const searchParams = useSearchParams()
  const activeId = id || 'intro'

  // Autoplay solicitado desde la Home ("Escuchar la introducción"): el
  // navegador puede exigir un toque adicional; si el speak() programado no
  // arranca, el botón Reproducir queda visible de inmediato.
  const wantsAutoplay = searchParams[0].get('autoplay') === '1'
  const autoplayDoneRef = useRef(false)

  const currentContent: GuidePart | undefined = useMemo(() => {
    if (activeId.startsWith('dia-')) {
      const dayNum = parseInt(activeId.replace('dia-', ''), 10)
      return convertDayToGuidePart(dayNum)
    }
    return getChapterById(activeId)
  }, [activeId])

  const dayDetails = useMemo(() => {
    if (activeId.startsWith('dia-')) {
      const dayNum = parseInt(activeId.replace('dia-', ''), 10)
      return getDayByNumber(dayNum)
    }
    return null
  }, [activeId])

  // Flatten all paragraphs of the chapter for speech synthesis
  const flattenedParagraphs: ParagraphItem[] = useMemo(() => {
    if (!currentContent) return []
    const items: ParagraphItem[] = []
    let count = 0

    currentContent.sections.forEach((section) => {
      section.paragraphs.forEach((text, pIdx) => {
        items.push({
          id: `${section.id}-p-${pIdx}`,
          sectionTitle: section.title,
          text,
          globalIndex: count++,
        })
      })
    })

    return items
  }, [currentContent])

  // Load saved initial paragraph index for this chapter
  const [initialParagraphIndex, setInitialParagraphIndex] = useState(0)
  const [initialRate, setInitialRate] = useState(1.0)
  const [voiceGender, setVoiceGender] = useState<VoiceGender>('femenina')
  const [checkedListItems, setCheckedListItems] = useState<Record<number, boolean>>({})

  useEffect(() => {
    const saved = loadAudiobookProgress()
    if (saved.lastChapterId === activeId) {
      setInitialParagraphIndex(saved.lastParagraphIndex || 0)
    } else {
      setInitialParagraphIndex(0)
    }
    if (saved.playbackRate) {
      setInitialRate(saved.playbackRate)
    }
    setVoiceGender(saved.voiceGender || 'femenina')

    // Save that user opened this chapter
    saveAudiobookProgress({
      lastChapterId: activeId,
      lastParagraphIndex: saved.lastChapterId === activeId ? saved.lastParagraphIndex : 0,
    })
  }, [activeId])

  const {
    isSupported,
    isPlaying,
    isPaused,
    currentIndex,
    playbackRate,
    voiceName,
    play,
    pause,
    stop,
    nextParagraph,
    previousParagraph,
    goToParagraph,
    changeRate,
    changeVoiceGender,
    availability,
  } = useSpeechSynthesis({
    paragraphs: flattenedParagraphs,
    initialIndex: initialParagraphIndex,
    initialRate: initialRate,
    initialVoiceGender: voiceGender,
    onParagraphChange: (idx) => {
      saveAudiobookProgress({
        lastChapterId: activeId,
        lastParagraphIndex: idx,
      })
    },
    onCompleted: () => {
      if (activeId.startsWith('dia-')) {
        const dayNum = parseInt(activeId.replace('dia-', ''), 10)
        markDayCompleted(dayNum)
      } else {
        markChapterCompleted(activeId)
      }
    },
  })

  // Autoplay: un único intento cuando el hook de síntesis esté listo. En
  // muchos navegadores móviles el primer play() debe venir de un gesto del
  // usuario; si el speak() no arranca, el botón Reproducir queda a la vista.
  useEffect(() => {
    if (!wantsAutoplay || autoplayDoneRef.current || !isSupported) return
    autoplayDoneRef.current = true
    const t = window.setTimeout(() => {
      play()
    }, 350)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsAutoplay, isSupported])

  // Auto-scroll the active paragraph into view
  const activeParagraphRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (activeParagraphRef.current && isPlaying) {
      activeParagraphRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }, [currentIndex, isPlaying])

  const navLinks = getNextAndPreviousContent(activeId)

  const handleRateSelect = (val: string) => {
    const rate = parseFloat(val)
    changeRate(rate)
    saveAudiobookProgress({ playbackRate: rate })
  }

  const handleVoiceGenderChange = (gender: VoiceGender) => {
    setVoiceGender(gender)
    saveVoiceGender(gender)
    changeVoiceGender(gender)
  }

  const handleToggleChecklist = (idx: number) => {
    setCheckedListItems((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }))
  }

  const handleMarkAsDone = () => {
    if (activeId.startsWith('dia-')) {
      const dayNum = parseInt(activeId.replace('dia-', ''), 10)
      markDayCompleted(dayNum)
    } else {
      markChapterCompleted(activeId)
    }
    if (navLinks.next) {
      navigate(navLinks.next.route)
    }
  }

  if (!currentContent) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4 space-y-4">
        <h2 className="text-xl font-bold">Contenido no encontrado</h2>
        <p className="text-sm text-muted-foreground">
          El capítulo solicitado no existe o el identificador se escribió de forma incorrecta.
        </p>
        <Button asChild>
          <Link to="/sumario">Volver al índice</Link>
        </Button>
      </div>
    )
  }

  const totalParagraphs = flattenedParagraphs.length
  const currentProgressPercent =
    totalParagraphs > 0 ? Math.round((currentIndex / totalParagraphs) * 100) : 0

  return (
    <div className="py-6 md:py-10 max-w-4xl mx-auto px-4 space-y-8 pb-36">
      {/* Top Bar with Breadcrumbs & Context */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          to={activeId.startsWith('dia-') ? '/plano-21-dias' : '/sumario'}
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{activeId.startsWith('dia-') ? 'Plan de 21 días' : 'Índice'}</span>
        </Link>

        <div className="flex items-center gap-2">
          {activeId.startsWith('dia-') ? (
            <Badge className="bg-blue-600 text-white">{currentContent.title.split(':')[0]}</Badge>
          ) : (
            <Badge variant="outline" className="text-amber-600 border-amber-500/40">
              {currentContent.category.toUpperCase()}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            ~{currentContent.estimatedMinutes} min de escucha
          </span>
        </div>
      </div>

      {/* Chapter Header */}
      <div className="space-y-3 border-b pb-6">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
          {currentContent.title}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {currentContent.subtitle}
        </p>
      </div>

      {/* Aviso honesto: el dispositivo no tiene voces en español del género elegido */}
      {isSupported &&
        availability.ready &&
        availability.total > 0 &&
        !availability.currentMatchesGender && (
          <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20">
            <CardContent className="p-4 flex items-start gap-3 text-blue-900 dark:text-blue-200 text-xs sm:text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 text-blue-600" />
              <span>
                {availability.total === 1 ? (
                  <>
                    Este dispositivo tiene solo 1 voz en español disponible, por lo que el audio
                    será el mismo en los dos géneros. Para tener voz femenina y masculina reales,
                    instala más voces en los ajustes del sistema (Windows:{' '}
                    <em>Configuración → Hora e idioma → Voz</em>; Android:{' '}
                    <em>Ajustes → Accesibilidad → Salida de texto a voz</em>).
                  </>
                ) : (
                  <>
                    Este dispositivo no tiene ninguna voz en español de género{' '}
                    {voiceGender === 'femenina' ? 'femenino' : 'masculino'} (
                    {`${availability.total} voces en español disponibles`}). Se mantendrá la voz
                    actual y el audio sonará igual hasta que instales más voces en los ajustes del
                    sistema.
                  </>
                )}
              </span>
            </CardContent>
          </Card>
        )}

      {/* Warning if Speech API is not supported in the user's browser */}
      {!isSupported && (
        <Card className="border-amber-500 bg-amber-50/50 dark:bg-amber-950/30">
          <CardContent className="p-4 flex items-center gap-3 text-amber-800 dark:text-amber-200 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
            <span>
              La síntesis de voz (Web Speech) no está disponible en este navegador. Aun así puedes
              leer el texto completo en la pantalla.
            </span>
          </CardContent>
        </Card>
      )}

      {/* Text Content with Active Paragraph Highlight */}
      <div className="space-y-10">
        {currentContent.sections.map((section) => {
          return (
            <section key={section.id} className="space-y-4">
              {/* El título de la intro ya está en el h1 del capítulo: se muestra una sola vez */}
              {section.title !== currentContent.title && (
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground/90 flex items-center gap-2 pt-2 border-l-2 border-amber-500 pl-3">
                  {section.title}
                </h2>
              )}

              <div className="space-y-3.5">
                {section.paragraphs.map((paragraphText, pIdx) => {
                  const item = flattenedParagraphs.find((fp) => fp.id === `${section.id}-p-${pIdx}`)
                  const isCurrent = item && item.globalIndex === currentIndex

                  return (
                    <div
                      key={pIdx}
                      ref={isCurrent ? activeParagraphRef : null}
                      onClick={() => item && goToParagraph(item.globalIndex)}
                      className={`p-4 rounded-xl transition-all cursor-pointer text-base sm:text-lg leading-relaxed ${
                        isCurrent
                          ? 'bg-amber-500/15 border-2 border-amber-500/80 shadow-md text-foreground font-medium pl-5 scale-[1.01]'
                          : 'hover:bg-muted/50 border border-transparent text-foreground/80'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isCurrent && (
                          <div className="w-2 h-2 rounded-full bg-amber-500 mt-2.5 shrink-0 animate-ping" />
                        )}
                        <p className="flex-1">{paragraphText}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      {/* Extras se for uma sessão do Plano de 21 Dias (Registro e Checklist interativo) */}
      {dayDetails && (
        <div className="space-y-6 pt-6 border-t">
          {/* Registro guiado */}
          {dayDetails.registro && (
            <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 font-bold text-base text-blue-900 dark:text-blue-200">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                  {dayDetails.registro.title}
                </div>
                <p className="text-xs sm:text-sm text-blue-800 dark:text-blue-300">
                  {dayDetails.registro.prompt}
                </p>
                <div className="space-y-2.5 pt-1">
                  {dayDetails.registro.questions.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-background border border-blue-200 dark:border-blue-900/60 text-xs sm:text-sm space-y-1.5"
                    >
                      <span className="font-semibold text-foreground block">
                        {idx + 1}. {q}
                      </span>
                      <textarea
                        placeholder="Reflexiona y anota tus impresiones de la práctica aquí..."
                        rows={2}
                        className="w-full text-xs p-2 rounded-md border border-input bg-background/50 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Checklist diária interativa */}
          {dayDetails.checklist && (
            <Card className="border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2 font-bold text-base text-emerald-900 dark:text-emerald-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  {dayDetails.checklist.title}
                </div>
                <div className="space-y-2">
                  {dayDetails.checklist.items.map((item, idx) => {
                    const isChecked = !!checkedListItems[idx]
                    return (
                      <label
                        key={idx}
                        onClick={() => handleToggleChecklist(idx)}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-emerald-100/60 dark:bg-emerald-950/40 border-emerald-400 line-through text-muted-foreground'
                            : 'bg-background border-emerald-200 dark:border-emerald-900/60 text-foreground hover:bg-emerald-50/50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-1 h-4 w-4 rounded-sm border-emerald-500 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="text-xs sm:text-sm flex-1">{item}</span>
                      </label>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Navegação entre Capítulos inferior */}
      <div className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
        {navLinks.prev ? (
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link to={navLinks.prev.route} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span>Anterior: {navLinks.prev.title}</span>
            </Link>
          </Button>
        ) : (
          <div />
        )}

        <Button
          onClick={handleMarkAsDone}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Marcar como completado</span>
        </Button>

        {navLinks.next ? (
          <Button
            asChild
            className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold"
          >
            <Link to={navLinks.next.route} className="flex items-center gap-2">
              <span>Siguiente: {navLinks.next.title}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        ) : (
          <div />
        )}
      </div>

      {/* Floating Bottom Audio Player (Player Estilo Audiolivro) */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-3 sm:p-4 bg-background/95 backdrop-blur-md border-t shadow-2xl">
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Progress bar do capítulo */}
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span className="truncate max-w-[200px] sm:max-w-sm font-medium text-foreground">
              {flattenedParagraphs[currentIndex]?.sectionTitle || currentContent.title}
            </span>
            <span>
              Párrafo {currentIndex + 1} de {totalParagraphs} ({currentProgressPercent}%)
            </span>
          </div>

          <Progress value={currentProgressPercent} className="h-1.5 [&>div]:bg-amber-500" />

          {/* Player Controls */}
          <div className="flex items-center justify-between gap-2 pt-1">
            {/* Speed + voice gender control */}
            <div className="flex items-start gap-2 shrink-0">
              <Select value={playbackRate.toString()} onValueChange={handleRateSelect}>
                <SelectTrigger className="h-9 w-20 text-xs font-semibold">
                  <SelectValue placeholder="1x" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0.75">0.75x</SelectItem>
                  <SelectItem value="0.9">0.9x</SelectItem>
                  <SelectItem value="1">1.0x</SelectItem>
                  <SelectItem value="1.15">1.15x</SelectItem>
                  <SelectItem value="1.25">1.25x</SelectItem>
                  <SelectItem value="1.5">1.5x</SelectItem>
                </SelectContent>
              </Select>
              <VoiceGenderSelect value={voiceGender} onChange={handleVoiceGenderChange} />
            </div>

            {/* Play/Pause/Rewind/Forward buttons */}
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={previousParagraph}
                disabled={currentIndex <= 0}
                className="h-9 w-9 text-foreground hover:bg-muted"
                title="Párrafo anterior"
                aria-label="Párrafo anterior"
              >
                <SkipBack className="w-4 h-4" />
              </Button>

              <Button
                size="icon"
                onClick={isPlaying ? pause : play}
                className="h-11 w-11 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold shadow-md transition-transform active:scale-95"
                title={isPlaying ? 'Pausar' : 'Reproducir'}
                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-slate-950" />
                ) : (
                  <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                )}
              </Button>

              <Button
                size="icon"
                variant="ghost"
                onClick={nextParagraph}
                disabled={currentIndex >= totalParagraphs - 1}
                className="h-9 w-9 text-foreground hover:bg-muted"
                title="Párrafo siguiente"
                aria-label="Párrafo siguiente"
              >
                <SkipForward className="w-4 h-4" />
              </Button>

              <Button
                size="icon"
                variant="ghost"
                onClick={() => goToParagraph(0)}
                className="h-9 w-9 text-muted-foreground hover:text-foreground hidden sm:inline-flex"
                title="Reiniciar capítulo"
                aria-label="Reiniciar capítulo"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>

            {/* Voice info & Next chapter shortcut */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground">
                <Volume2 className="w-3.5 h-3.5 text-amber-500" />
                <span className="truncate max-w-[120px]" title={voiceName}>
                  {voiceName}
                </span>
              </div>

              {navLinks.next && (
                <Button asChild size="sm" variant="ghost" className="text-xs h-9">
                  <Link to={navLinks.next.route} className="flex items-center gap-1">
                    <span className="hidden sm:inline">Siguiente</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
